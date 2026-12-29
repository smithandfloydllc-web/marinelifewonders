// The manatee and dugong world map. Drawing: Marine Life Wonders.
// The coasts are our own simplified outline, plotted by hand from longitude and latitude; no map file was copied.
// The colored coasts are drawn from the ranges written in the sources named on the page, not from anyone's range map.
// Each point is [longitude, latitude]. X and Y turn them into the drawing's units: 4 units to a degree.
const K = 4, W0 = -100, N0 = 40, E1 = 180, S1 = -41;
const xy = ([lon, lat]) => `${Math.round((lon - W0) * K * 10) / 10},${Math.round((N0 - lat) * K * 10) / 10}`;
const line = (pts) => `M${pts.map(xy).join(' ')}`;
const area = (pts) => `${line(pts)}Z`;
const p = (s) => s.trim().split(/\s+/).map((t) => t.split(',').map(Number));

const eastAmerica = p('-64,48.5 -61,46 -66,44 -70,43.5 -70.5,42 -70,41.7 -74,40.5 -75.5,38 -76,36 -75.6,35.2 -77.5,34.2 -79.5,33 -81.2,31.5 -81.3,29.8 -80.4,27.5 -80.1,25.8 -81,25.1 -81.8,26.2 -82.7,27.8 -82.8,29 -84,30 -85.3,29.7 -87,30.4 -89,30.3 -89.3,29.1 -90.5,29.1 -92,29.6 -94,29.6 -96,28.5 -97.3,27.5 -97.2,25.8 -97.7,23.5 -97.5,21.5 -96.3,19.3 -95,18.5 -93.5,18.4 -92,18.7 -90.7,19.5 -90.4,21 -88.3,21.5 -87,21.5 -87.5,19.8 -87.9,18.3 -88.2,17 -88.7,15.9 -87.5,15.8 -86,15.9 -84.5,15.8 -83.2,15 -83.5,13.5 -83.7,11.5 -83,10 -81.7,9 -80.3,9.1 -79.5,9.6 -78,9.3 -77,8.4 -76,9.2 -75.5,10.5 -74.8,11.1 -73.3,11.3 -72,12.2 -71.3,11.5 -71.8,10 -71,9.5 -71,10.7 -70,12 -68.5,11 -67,10.6 -65,10.1 -62.5,10.6 -61.8,9.9 -60.5,8.6 -58.5,7 -57,6 -54,5.9 -51.8,4.5 -50.5,2 -50,0.5 -48.5,-0.8 -46,-1.1 -44,-2.5 -41.5,-2.9 -39,-3.4 -37,-4.8 -35.3,-5.3 -34.8,-7.5 -35.5,-9.5 -37,-11 -38.5,-13 -39,-15.5 -39.2,-18 -40.5,-20.5 -42,-23 -44.5,-23.2 -47,-24.8 -48.6,-26.5 -49,-28.7 -51,-31 -53.5,-34 -56,-34.9 -58.3,-34 -57,-36.3 -58,-38.2 -62,-39 -62.3,-44');
const westAmerica = p('-73.5,-44 -73.2,-37 -71.6,-33 -71.4,-30 -70.4,-25 -70.2,-19 -72,-17 -76,-14 -77.3,-11.8 -79,-8 -81.2,-6 -80.5,-3.5 -80.9,-2.2 -80,0.5 -78.5,2 -77.3,4 -77.5,6.5 -78.3,8.3 -79.5,8.9 -80.4,8 -81.5,7.6 -83,8.4 -85,10 -86,11.5 -87.7,13 -90,13.7 -92.2,14.5 -94.5,16.2 -96.5,15.7 -102,17.6 -108,24 -108,48.5');
const africa = p('-5.9,35.8 -9.6,31.5 -10,29.5 -13,27.7 -15,25.5 -17,21.5 -16.2,19 -16.5,16 -17.5,14.7 -16.7,12.5 -15,10.8 -13.3,9 -12.5,7.5 -9.3,5.5 -7.6,4.4 -4,5.2 -2,4.8 1.2,6 4.3,6.3 6,4.3 8.6,4.6 9.8,3.5 9.6,1 8.8,-0.8 11,-3.8 12.2,-6 13.4,-9 13.7,-12 12,-16.5 13.5,-21 14.5,-23 15.2,-27 17.3,-30.5 18.4,-34 20,-34.8 25.7,-34 28.5,-32.8 31.2,-29.5 32.8,-26 35.4,-24 35,-20 37,-17.7 40.7,-15 40.5,-10.8 39.3,-7 39.2,-4.7 41.5,-1.8 46,2.5 49,7 51.2,11.8 48,11.1 44.5,10.4 43.2,11.6 42.7,13 39.5,15.5 37.3,19 37,21 35.5,24 33.6,27.5 32.6,29.9');
const asia = p('34.2,27.8 34.9,29.4 35,28 37.2,25 39,21.5 41.5,17.5 42.8,15 43.4,12.7 45,12.8 49,14.2 52.2,15.7 55.2,17.5 57.8,19 59.8,22.5 58.5,23.6 56.5,24.9 56.3,26.2 54.5,24.5 52,24 51.5,25.5 50.7,25.3 50.1,26.6 48.5,28.4 48,29.9 50,30.2 51.5,27.9 54.5,26.6 56.8,27.1 57.3,25.7 61.6,25.1 66.5,25.3 67.5,23.9 68.8,22.9 70.3,22.7 69,22.3 70.3,20.8 72.5,21.5 72.8,19 73.5,16 74.8,13 76.3,9.8 77.5,8.1 78.2,9 79.3,10.2 80,12 80.2,15 82.3,16.6 85,19.5 87,21.3 89,21.9 91.5,22.6 92.3,20.8 94.3,18.5 94.4,16 97,17 97.7,15 98.6,11.5 98.3,8.3 100.3,6 101.4,2.8 103.6,1.4 103.4,4.5 100.7,7 99.3,9.4 99.9,12 100.5,13.4 102,12.5 103.5,10.6 105,8.6 106.8,10.4 109.2,11.6 109,14 107,16.8 105.8,19 106.7,20.6 108.2,21.5 110,20.4 111,21.5 114.2,22.3 117,23.4 119.5,25.5 121.8,28.5 121.8,31.5 119.5,34.8 120.5,36.2 122.5,37.2 119,37.3 118,39 121.5,40.6 121.3,39 124.4,39.9 125,38 126.5,37 126.5,34.5 129.2,35.3 129.3,37.2 127.5,39.8 130,42.3 135,44 140,48.5');
const europe = p('-4.6,48.5 -1.2,46 -1.6,43.4 -8.7,43 -9.3,38.8 -8.9,37 -5.5,36 -2,36.8 -0.3,39 0.8,41 3.1,42.8 5,43.3 8.8,44.4 11,42.4 15,40.2 15.8,38 16.5,39.5 18.4,40 16,41.8 13.6,43.4 12.3,45 13.7,45 16,43.5 19.4,41 21.3,37.5 22.8,36.5 24,38 23.5,40.3 26,40.7 29,41.1 28,42 28.5,44 30.8,46.5 33.5,44.5 38,44.5 41.5,41.6 36,41.3 31.5,41.2 29,41 26.5,39 27.5,36.8 30.5,36.8 32,36.2 36,36.7 35.9,35 34.9,32.8 34.2,31.3 32.3,31.2 29,30.9 25,31.6 23,32.6 20,32.5 19,30.4 15,32.3 10.2,34 11,35 10,37.2 3,36.8 -2,35.1');
const islands = [
  '-84.9,21.9 -83,23 -80.5,23.1 -77.5,21.9 -75,20.7 -74.2,20.2 -77.5,19.9 -77.2,20.7 -78.5,21.3 -81.5,22.1 -83.5,22.2', '-74.4,18.5 -72.8,19.9 -70,19.8 -68.4,18.6 -70,18.3 -71.6,17.8', '-78.3,18.4 -76.3,18.1 -77,17.8', '-67.2,18.5 -65.6,18.4 -67.1,17.9',
  '49.3,-12 50.4,-15.8 49,-18 47.1,-25 45,-25.5 43.5,-22 44.4,-19.5 44.4,-16.2 47,-15.3 48.5,-13.5', '80,9.7 81.8,7.5 80.6,6 79.8,7.5',
  '95.3,5.6 98,4.4 100.4,2.3 103.5,-0.8 106,-3 105.8,-5.8 102.3,-4 100.3,-0.9 98.6,1.8', '105.2,-6.8 106.8,-6 110.8,-6.5 114.4,-7.7 114.4,-8.6 110,-8 106.4,-7.4', '109,1.5 111.4,2.6 113.2,3.5 116.8,7 119.2,5.2 117.8,3.5 118.9,1 117.5,0 116.3,-3.2 114.5,-4 111.7,-3.3 110,-1.3',
  '119.5,-5.5 119,-3 119.8,0 120.8,1.3 125,1.5 120.8,0.6 120.2,-0.9 123.3,-0.9 121.7,-1.9 122.9,-4.4 121.3,-2.9 120.4,-5.5', '123.6,-10.3 127.2,-8.4 125,-8.8', '116,-8.4 119,-8.3 122.9,-8.2 122.8,-8.7 119,-9 116,-8.9',
  '120.6,18.5 122.2,18.4 121.6,16 122,14 124,13 123,13.2 120.7,13.8 120,15.5', '122,7 123.5,8.6 125.4,9.8 126.4,8 126.2,6.3 125.4,5.7 124,6.8', '122,11.8 125,12.4 125.3,10.3 123,9.1 122,10.5', '117.2,8.4 119.5,11.3 119.2,10', '121.5,25.2 121.9,24.9 120.8,22 120.1,23.2', '108.7,19.2 110.9,20 110.4,18.5 109,18.3',
  '130,33 131,34 133,35.5 136,35.8 137,37.3 139.5,38.3 140.2,41 141.5,41.3 142,39.5 140.8,36 138.5,34.7 135.8,33.5 133,34.2 131.8,33.2 131,31.3 130.2,31.4', '131,-0.8 134,-0.8 135,-3.3 138,-1.7 141,-2.6 145.8,-5 147.8,-6.1 147.2,-7 150.7,-10.4 147.5,-10 144.5,-7.7 143,-9.2 139,-8.1 138.5,-6.5 135,-4.4 132.8,-4 132,-2.8',
  '148.4,-5.7 152.2,-4.2 151.5,-5.5 149.7,-6.3', '155,-5.5 157,-7.3 160,-9.3 161.5,-10.2 159.7,-9.7 156.5,-7.8', '166.7,-14.8 167.3,-15.3 168.3,-17.7 167.6,-16.3', '164,-20.1 167,-22.2 165.8,-21.8',
  '142.5,-10.7 143.8,-14.3 145.3,-15 146.2,-18.8 149,-20.5 150.8,-23.3 153.2,-25.5 153.5,-28.3 152.7,-32 150.8,-34.8 150,-37.3 146.5,-39 144.5,-38.2 141,-38.2 138.2,-35.6 137.7,-33.2 136,-34.8 134,-32.6 131,-31.5 126,-32.3 123.6,-33.9 118,-35 115.1,-34.3 115.7,-31.7 114.2,-27.5 113.4,-25.5 113.8,-22.2 116.8,-20.6 121,-19.4 122.2,-17.2 125,-15 127,-14 129.5,-14.9 131,-12.2 136.7,-12.2 135.5,-14.9 139.3,-17.4 140.9,-17.4 141.7,-14.5 141.7,-12.5', '144.7,-40.8 148.3,-40.8 147,-43.5 145.3,-42.3', '173,-34.6 175.8,-36.8 178.5,-37.8 177,-39.6 175.2,-41.5 174,-39.2 174.7,-37.3',
].map(p);
// Part of a coast, from the point nearest one place to the point nearest another.
const near = (pts, [lon, lat]) => pts.reduce((b, q, i) => { const d = (q[0] - lon) ** 2 + (q[1] - lat) ** 2; return d < b[1] ? [i, d] : b; }, [0, 1e9])[0];
const part = (pts, a, b) => { const i = near(pts, a), j = near(pts, b); return pts.slice(Math.min(i, j), Math.max(i, j) + 1); };
const loop = (i) => [...islands[i], islands[i][0]];

const land = [area([...eastAmerica, ...westAmerica]), area([...africa, ...asia, ...europe]), ...islands.map(area)].join('');

// Ranges, in words, then as lines. Dots are small islands. Sources: see src/_includes/compare/seacow-map.njk.
const dot = (list) => p(list).map(([a, b]) => `${line([[a, b]])} l0.1,0`).join('');
const aus = islands[24];
const ranges = {
  // Texas to Delaware in warm months, south to Bahia, Brazil; and Cuba, Hispaniola, Jamaica and Puerto Rico
  west: [line(part(eastAmerica, [-75.5, 38], [-39, -14.5])), ...[0, 1, 2, 3].map((n) => line(loop(n)))].join(''),
  // The Amazon from its mouth to Peru, with the Rio Negro and the rivers of Colombia and Ecuador
  amazon: [p('-50,-0.8 -52,-1.6 -54.7,-2.4 -58.4,-3.1 -60,-3.2 -64.7,-3.4 -69.9,-4.2 -73.2,-3.8 -75,-4.5'), p('-60,-3.1 -62.5,-1.2 -66,-0.3'), p('-72.6,-3.6 -74.5,-1.8 -76,-0.8'), p('-68,-3.3 -71,-2.4 -73.5,-1')].map(line).join(''),
  // Senegal River to the Longa River in Angola, and up the Niger and the Benue
  africa: [line(part(africa, [-16.5, 16], [13.5, -10.2])), line(p('6,4.4 6.7,7.8 4.5,11.5 2.1,13.5 0,16.3 -3,16.8 -4.2,14.5 -8,12.6 -9.6,11')), line(p('6.7,7.8 9,8 12.5,9.3 13.8,9.4'))].join(''),
  dugong: [
    line(part(africa, [32.6, 29.9], [43.2, 11.6])), line(part(asia, [35, 28], [43.4, 12.7])), // Red Sea
    line(part(africa, [42.5, -0.6], [32.8, -26])), line(p('47,-15.3 48.5,-13.5 49.3,-12 49.8,-13')), dot('43.7,-12.3 45.2,-12.8 46.4,-9.4'), // East Africa, northern Madagascar, Moheli, Mayotte, Aldabra
    line(p('50.1,26.6 50.7,25.3 51.5,25.5 52,24 54.8,24.8')), // Gulf
    line(p('68.8,22.9 70.3,22.7 69,22.3')), line(p('78.2,9 79.3,10.2')), line(p('80,9.7 79.8,8.4')), dot('92.8,12 93.8,7.6'), // Kutch, Mannar and Palk Bay, Andaman and Nicobar
    line(p('98.6,11.5 98.3,8.3 100.3,6')), line(p('103.6,1.4 103.8,2.4')), line(p('102.6,11.8 103.5,10.6 104.8,10')), dot('106.6,8.7'), // Myanmar and Thailand, Johor, Cambodia and Vietnam
    ...[7, 8, 9, 10, 11, 12, 13, 14, 15].map((n) => line(loop(n))), // Indonesia, Malaysian Borneo, Brunei, Timor-Leste, Philippines
    dot('127.9,26.4 124.2,24.4 134.5,7.4'), ...[19, 20, 21, 22, 23].map((n) => line(loop(n))), // Okinawa, Palau, New Guinea, Solomons, Vanuatu, New Caledonia
    line(part(aus, [146.5, -39], [113.4, -25.5]).slice(-1).concat(aus.slice(aus.findIndex((q) => q[0] === 113.8)), aus.slice(0, aus.findIndex((q) => q[0] === 153.5)))), // Shark Bay, around the north, to Moreton Bay
  ].join(''),
  gone: [line(p('108.2,21.5 110,20.4 111,21.5 114.2,22.3 117,23.4')), line(loop(16)), dot('57.5,-20.3 63.4,-19.7')].join(''), // southern China, Taiwan, Mauritius and Rodrigues
};
// Two halves that meet at 30 degrees east: side by side on a wide screen, one above the other on a phone.
const half = (a, b) => `${(a - W0) * K} 0 ${(b - a) * K} ${(N0 + 35) * K}`;

const PLACES = {
  'North and Central America, Caribbean': ['west', 'Florida|All year. In winter Florida manatees gather at warm springs.', 'Georgia to Delaware|Warm months only.', 'Alabama to Texas|Warm months only.', 'Mexico (Gulf and Caribbean)', 'Belize', 'Guatemala', 'Honduras', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Jamaica', 'Haiti', 'Dominican Republic', 'Puerto Rico', 'Bahamas|A few, some of them from Florida.', 'Trinidad and Tobago'],
  'South America': ['west', 'Brazil, the coast|As far south as Bahia.', 'Brazil, the Amazon|*amazon', 'Colombia, the Caribbean coast', 'Colombia, the Amazon|*amazon', 'Ecuador|*amazon', 'French Guiana', 'Guyana', 'Peru|*amazon', 'Suriname', 'Venezuela'],
  'Africa, Atlantic side': ['africa', 'Angola', 'Benin', 'Cameroon', 'Chad', "Côte d'Ivoire", 'Democratic Republic of the Congo', 'Equatorial Guinea', 'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Liberia', 'Mali|In the Niger River, far from the sea.', 'Mauritania', 'Niger|In the Niger River, far from the sea.', 'Nigeria', 'Republic of the Congo', 'Senegal', 'Sierra Leone', 'Togo'],
  'Africa, Indian Ocean and Red Sea': ['dugong', 'Comoros', 'Djibouti', 'Egypt, the Red Sea', 'Eritrea', 'Kenya', 'Madagascar', 'Mauritius|*gone', 'Mayotte', 'Mozambique|The largest known herd in East Africa lives around the Bazaruto islands.', 'Seychelles|Only at Aldabra.', 'Somalia', 'Sudan', 'Tanzania'],
  'Middle East and South Asia': ['dugong', 'Bahrain', 'India', 'Qatar', 'Saudi Arabia', 'Sri Lanka|In the northwest.', 'United Arab Emirates', 'Yemen'],
  'East and Southeast Asia': ['dugong', 'Brunei', 'Cambodia', 'China|*gone', 'Indonesia', 'Japan|Only in the southern islands around Okinawa, and fewer than 10 are thought to be left.', 'Malaysia', 'Myanmar', 'Philippines', 'Singapore', 'Taiwan|*gone', 'Thailand', 'Timor-Leste', 'Vietnam'],
  'Australia and the Pacific': ['dugong', 'Australia, the north|From Shark Bay in the west to Moreton Bay in the east. No country has more.', 'New Caledonia', 'Palau', 'Papua New Guinea', 'Solomon Islands', 'Vanuatu'],
};
const places = Object.entries(PLACES).map(([name, [kind, ...rest]]) => ({ name, items: rest.map((s) => { const [n, x = ''] = s.split('|'); return x[0] === '*' ? { name: n, kind: x.slice(1), note: '' } : { name: n, kind, note: x }; }) }));

export default { land, ranges, west: half(-100, 30), east: half(30, 172), places };
