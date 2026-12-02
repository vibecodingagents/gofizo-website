#!/usr/bin/env python3
"""Build a reproducible, attributed US/GB/CA GeoNames city directory.

This uses GeoNames cities500, not a statutory register of every legal city.
Raw downloads stay in a transient cache; the normalized data is versioned.
"""
import argparse
import collections
import datetime
import hashlib
import json
import pathlib
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor

BASE = 'https://download.geonames.org/export/dump/'
US_STATES_DC = set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split())
UK_CONSTITUENT_COUNTRIES = {'ENG', 'SCT', 'WLS', 'NIR'}
ACTIVE_FEATURES = {'PPL', 'PPLA', 'PPLA2', 'PPLA3', 'PPLA4', 'PPLA5', 'PPLC'}
SCHEMA = ['id', 'country', 'name', 'ascii', 'admin1Code', 'admin1', 'latitude', 'longitude', 'timezone', 'population', 'featureCode']

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=pathlib.Path, default=pathlib.Path(__file__).resolve().parents[1] / 'data')
    parser.add_argument('--cache', type=pathlib.Path, default=pathlib.Path(__file__).resolve().parents[1] / '.cache' / 'geonames')
    parser.add_argument('--refresh', action='store_true')
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    args.output.mkdir(parents=True, exist_ok=True)
    headers = {}

    def download(name):
        target = args.cache / name
        if args.refresh or not target.exists():
            request = urllib.request.Request(BASE + name, headers={'User-Agent': 'GoFizo-location-directory/1.0'})
            with urllib.request.urlopen(request, timeout=60) as response:
                headers[name] = {'last_modified': response.headers.get('Last-Modified'), 'etag': response.headers.get('ETag')}
                temporary = target.with_suffix(target.suffix + '.part')
                with temporary.open('wb') as dest:
                    while True:
                        chunk = response.read(1024 * 1024)
                        if not chunk:
                            break
                        dest.write(chunk)
                temporary.replace(target)
        return target

    names = ['cities500.zip', 'admin1CodesASCII.txt', 'readme.txt']
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(download, names))

    admin1 = {}
    for line in (args.cache / 'admin1CodesASCII.txt').read_text(encoding='utf-8').splitlines():
        cols = line.split('\t')
        if len(cols) >= 2:
            admin1[cols[0]] = cols[1]

    rows = []
    excluded = collections.Counter()
    source_country_counts = collections.Counter()
    missing_admin = set()
    with zipfile.ZipFile(args.cache / 'cities500.zip') as archive:
        with archive.open('cities500.txt') as source:
            for binary in source:
                fields = binary.decode('utf-8').rstrip('\r\n').split('\t')
                if len(fields) != 19 or fields[8] not in {'US', 'GB', 'CA'}:
                    continue
                source_country_counts[fields[8]] += 1
                if fields[6] != 'P' or fields[7] not in ACTIVE_FEATURES:
                    excluded['excluded_feature_' + fields[7]] += 1
                    continue
                if fields[8] == 'US' and fields[10] not in US_STATES_DC:
                    excluded['US_non_state_or_DC'] += 1
                    continue
                if fields[8] == 'GB' and fields[10] not in UK_CONSTITUENT_COUNTRIES:
                    excluded['GB_outside_four_constituent_countries'] += 1
                    continue
                region_key = fields[8] + '.' + fields[10]
                region = admin1.get(region_key, '')
                if not region:
                    missing_admin.add(region_key)
                rows.append([
                    int(fields[0]), fields[8], fields[1], fields[2], fields[10], region,
                    float(fields[4]), float(fields[5]), fields[17], int(fields[14]), fields[7]
                ])
    rows.sort(key=lambda row: (row[1], row[5].casefold(), row[2].casefold(), row[0]))
    encoded = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
    (args.output / 'cities.json').write_text(encoded + '\n', encoding='utf-8')
    counts = dict(sorted(collections.Counter(row[1] for row in rows).items()))
    notes = {
        'dataset': 'GeoNames cities500 extract, filtered for United States, United Kingdom and Canada',
        'downloaded_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'source_urls': [BASE + name for name in names],
        'source_readme_url': BASE + 'readme.txt',
        'source_feature_codes_url': 'https://www.geonames.org/export/codes.html',
        'license': 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
        'license_url': 'https://creativecommons.org/licenses/by/4.0/',
        'required_attribution': 'Geographic data: GeoNames, licensed under CC BY 4.0. Filtered and reformatted for this directory.',
        'attribution_url': 'https://www.geonames.org/',
        'coverage_statement': 'Cities and towns in the GeoNames cities500 extract: places above 500 population, or qualifying administrative seats. This is not an exhaustive legal register of every city, town or village. GeoNames supplies its data as is without a completeness warranty.',
        'country_codes': {'US': 'United States (50 states and District of Columbia)', 'GB': 'United Kingdom (England, Scotland, Wales, Northern Ireland)', 'CA': 'Canada'},
        'filters': {'feature_class': 'P', 'included_feature_codes': sorted(ACTIVE_FEATURES), 'US_admin1_codes': sorted(US_STATES_DC), 'GB_admin1_codes': sorted(UK_CONSTITUENT_COUNTRIES), 'excluded': 'Neighborhood/section records (PPLX), historical, abandoned and other non-settlement feature codes; US records outside the 50 states and DC; GB-coded records outside the four UK constituent countries (including Akrotiri and Dhekelia sovereign base areas).'},
        'format': 'Array of compact rows. Each array uses the field order in row_schema.',
        'row_schema': SCHEMA,
        'record_count': len(rows),
        'country_counts': counts,
        'source_country_record_counts_before_filters': dict(source_country_counts),
        'excluded_record_counts': dict(excluded),
        'missing_admin1_mappings': sorted(missing_admin),
        'normalized_file_bytes': len((encoded + '\n').encode('utf-8')),
        'normalized_sha256': hashlib.sha256((encoded + '\n').encode('utf-8')).hexdigest(),
        'source_response_headers': headers,
        'source_sha256': {name: hashlib.sha256((args.cache / name).read_bytes()).hexdigest() for name in names},
        'implementation_note': 'Use GeoNames id for disambiguating same-name places. GB is the source country code; UK may be used as the displayed country label or URL segment.'
    }
    (args.output / 'city-data-notes.json').write_text(json.dumps(notes, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'records': len(rows), 'country_counts': counts, 'bytes': notes['normalized_file_bytes'], 'missing_admin1': sorted(missing_admin)}, indent=2))

if __name__ == '__main__':
    main()
