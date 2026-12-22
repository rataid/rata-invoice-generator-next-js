export interface ClinicRow {
  unitId: string;
  clinicId: string;
  location: string;
  name: string;
  address: string;
  phone: string;
  email: string;
}

export const CLINICS: readonly ClinicRow[] = [
  {
    unitId: 'clt5o00sz0rys9y8scytn1s3e', clinicId: 'clt5o00t90ryu9y8s8lvz48bn', location: 'Gading Serpong', name: 'Klinik Utama Rata',
    address: 'Ruko Mendrisio 2B, No. 26-27, Jl. Boulevard Raya, Desa Cihuni, Kec. Pagedangan, Kab. Tangerang, Prov. Banten',
    phone: '6281114463257', email: 'clinicgs@rata.id',
  },
  {
    unitId: 'clt5nzzg60ahh9y8si1jevubk', clinicId: 'clt5nzzgg0ahj9y8s2ztcry6p', location: 'PIK', name: 'Klinik Utama Rata PIK',
    address: 'Ruko Metro Gallery, Jl. Pantai Indah Utara 2 Blok 8 No CE, Kelurahan Kapuk Muara, Kec. Penjaringan, Kota Adm. Jakarta Utara, Provinsi DKI Jakarta, Kode Pos: 14460',
    phone: '6281120271549', email: 'clinicpik@rata.id',
  },
  {
    unitId: 'cmelnbmm66zqvooulp0l96say', clinicId: 'cmelncaxf6zqxooulwb2z0vs8', location: 'Puri', name: 'Klinik Utama TANAM Implant Dental Center',
    address: 'Komplek Ruko Sentra Niaga Puri Indah Blok T-6 Nomor 16, Kelurahan Kembangan Selatan, Kec. Kembangan, Kota Adm.Jakarta Barat, Provinsi DKI Jakarta',
    phone: '6281120271550', email: 'klinik.puri@rata.id',
  },
  {
    unitId: 'clt5o70k456019y8sob1dxjt7', clinicId: 'clt5o70kc56039y8sygz21trc', location: 'Bandung', name: 'Klinik Utama TANAM Dental Implant Center',
    address: 'Paskal Hyper Square A-38, Jl. Pasir Kaliki No.25-27, Kel. Kebun Jeruk, Kec. Andir, Kota Bandung, Jawa Barat 40181',
    phone: '6281114463264', email: 'clinicbandung@rata.id',
  },
  {
    unitId: 'clt5o1gha3p8o9y8sfzakgpmt', clinicId: 'clt5o1ghj3p8q9y8sx8j7pjji', location: 'Surabaya', name: 'Klinik Utama Rata',
    address: 'Jalan Indragiri No. 48A, Desa/Kelurahan Darmo, Kec. Wonokromo, Kota Surabaya, Provinsi Jawa Timur, Kode Pos: 60241',
    phone: '6281114463260', email: 'clinicsurabaya@rata.id',
  },
  {
    unitId: 'clt5o00ax0kyr9y8sru8bc1zm', clinicId: 'clt5o00b60kyt9y8s9ou5xlc2', location: 'Menteng', name: 'Klinik Pratama Pure Dental Aesthetic',
    address: 'Jl. KH. Wahid Hasyim No. 47, Lantai 5, RT 001 RW 004, Kelurahan Gondangdia, Kecamatan Menteng, Kota Adm. Jakarta Pusat',
    phone: '6281120271553', email: 'clinicmenteng@rata.id',
  },
  {
    unitId: 'clt5o02zt0z1s9y8shbb1znzd', clinicId: 'clt5o03030z1u9y8sduj7zov1', location: 'Kelapa Gading', name: 'Klinik Utama TANAM Dental Implant Center Kelapa Gading',
    address: 'Jalan Raya Barat Boulevard Blok LC-7 No. 64, Kelurahan Kelapa Gading Barat, Kec. Kelapa Gading, Kota Adm. Jakarta Utara, Provinsi DKI Jakarta, Kode Pos: 14240',
    phone: '6281114463267', email: 'clinichybrid.kelapagadingoda@rata.id',
  },
  {
    unitId: 'cltdowip2000p9y9gnekv28ks', clinicId: 'cltdowrgm000r9y9gtfqif67k', location: 'Pakubuwono', name: 'Klinik Utama Rata Pakubuwono',
    address: 'Graha Pakubuwono, Lantai Mezzanine dan Lantai 3, Jl. Pakubuwono VI-71 Blok E.1, RT 011 RW 002, Kelurahan Gunung, Kec. Kebayoran Baru, Kota Adm. Jakarta Selatan, Provinsi DKI Jakarta, Kode Pos: 12120',
    phone: '6281114463266', email: 'clinic.pakubuwono@rata.id',
  },
];

export const clinicForUnit = (unitId: string | null | undefined): ClinicRow | null =>
  (unitId && CLINICS.find((c) => c.unitId === unitId || c.clinicId === unitId)) || null;

export const clinicByUnitId = (unitId: string | null | undefined): ClinicRow | null =>
  (unitId && CLINICS.find((c) => c.unitId === unitId)) || null;
