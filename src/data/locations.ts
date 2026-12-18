import type { CampusLocation, LocationCategory } from '../types';

export const CU_MAP_CENTER: [number, number] = [22.4715, 91.7890];

export const CATEGORY_LABELS: Record<LocationCategory, string> = {
  landmark: 'গুরুত্বপূর্ণ স্থান ও গেট',
  faculty: 'অনুষদ ও ইনস্টিটিউট',
  jhupri: 'ঝুপরি',
  male_hall: 'ছাত্র হলসমূহ',
  female_hall: 'ছাত্রী হলসমূহ',
  official_route: 'অতিরিক্ত অফিসিয়াল রুট স্থান (অযাচাইকৃত GPS)',
};

export const INITIAL_CAMPUS_LOCATIONS: CampusLocation[] = [
  // Landmarks
  { id: 'zero_point', name: 'জিরো পয়েন্ট', category: 'landmark', lat: 22.4710145, lng: 91.7934061, verified: true },
  { id: 'gate_2', name: '২ নং গেট', category: 'landmark', lat: null, lng: null, verified: false, aliases: ['২নং গেইট', '২ নং গেইট', '2 no gate'], note: 'অফিসিয়াল ভাড়া তালিকায় আছে; GPS স্থানাঙ্ক এখনো যাচাই হয়নি।' },
  { id: 'rail_station', name: 'রেলস্টেশন', category: 'landmark', lat: 22.470652, lng: 91.7942829, verified: true },
  { id: 'shaheed_minar', name: 'শহীদ মিনার', category: 'landmark', lat: 22.4707447, lng: 91.7870385, verified: true },
  { id: 'central_library', name: 'কেন্দ্রীয় লাইব্রেরি', category: 'landmark', lat: 22.4706424, lng: 91.7848565, verified: true, aliases: ['লাইব্রেরি'] },
  { id: 'admin_building', name: 'প্রশাসনিক ভবন', category: 'landmark', lat: 22.4714622, lng: 91.7856558, verified: true },
  { id: 'medical_center', name: 'মেডিকেল সেন্টার', category: 'landmark', lat: 22.4801455, lng: 91.7923801, verified: true, aliases: ['মেডিকেল'] },
  { id: 'jhorna', name: 'ঝরনা', category: 'landmark', lat: 22.4716785, lng: 91.7817762, verified: true },
  { id: 'hathazari_bus', name: 'হাটহাজারী বাস স্ট্যান্ড', category: 'landmark', lat: 22.4983172, lng: 91.8073824, verified: true },
  { id: 'botanical_garden', name: 'বোটানিক্যাল গার্ডেন', category: 'landmark', lat: 22.4604118, lng: 91.7901003, verified: true },
  { id: 'central_mosque', name: 'কেন্দ্রীয় মসজিদ', category: 'landmark', lat: 22.4761274, lng: 91.792707, verified: true },
  { id: 'gate_1', name: '১ নং গেট', category: 'landmark', lat: 22.4761488, lng: 91.813934, verified: true, aliases: ['১নং গেইট', '১ নং গেইট'] },

  // Faculties & Institutes
  { id: 'science_faculty', name: 'বিজ্ঞান অনুষদ', category: 'faculty', lat: 22.4702638, lng: 91.7828767, verified: true },
  { id: 'arts_faculty', name: 'কলা অনুষদ', category: 'faculty', lat: 22.4731458, lng: 91.7845585, verified: true },
  { id: 'social_science_faculty', name: 'সামাজিক বিজ্ঞান অনুষদ', category: 'faculty', lat: 22.473376, lng: 91.7874723, verified: true },
  { id: 'bba_faculty', name: 'বাণিজ্য অনুষদ (BBA)', category: 'faculty', lat: 22.4715718, lng: 91.7876793, verified: true },
  { id: 'law_faculty', name: 'আইন অনুষদ', category: 'faculty', lat: 22.4803354, lng: 91.7927949, verified: true },
  { id: 'biology_faculty', name: 'জীববিজ্ঞান অনুষদ', category: 'faculty', lat: 22.4674286, lng: 91.7806864, verified: true, aliases: ['জীববিজ্ঞান', 'বায়োলজি ফ্যাকাল্টি'] },
  { id: 'marine_science_faculty', name: 'সামুদ্রিক বিজ্ঞান অনুষদ', category: 'faculty', lat: 22.4703487, lng: 91.7828201, verified: true, aliases: ['মেরিন সায়েন্স'] },
  { id: 'engineering_faculty', name: 'প্রকৌশল অনুষদ', category: 'faculty', lat: 22.4705924, lng: 91.7852997, verified: true },
  { id: 'ier_institute', name: 'শিক্ষা ও গবেষণা ইনস্টিটিউট', category: 'faculty', lat: 22.4716902, lng: 91.7848009, verified: true },
  { id: 'forestry_institute', name: 'বন ও পরিবেশ ইনস্টিটিউট', category: 'faculty', lat: 22.4619867, lng: 91.7970318, verified: true },

  // Jhupri
  { id: 'arts_jhupri', name: 'কলা ঝুপরি', category: 'jhupri', lat: 22.4710876, lng: 91.7832875, verified: true },
  { id: 'social_jhupri', name: 'সোশ্যাল সায়েন্স ঝুপরি', category: 'jhupri', lat: 22.4734606, lng: 91.7883586, verified: true },
  { id: 'ladies_jhupri', name: 'লেডিজ ঝুপরি', category: 'jhupri', lat: 22.4702073, lng: 91.7869868, verified: true },

  // Male Halls
  { id: 'shahjalal_hall', name: 'শাহজালাল হল', category: 'male_hall', lat: 22.4724099, lng: 91.7928206, verified: true },
  { id: 'shah_amanat_hall', name: 'শাহ আমানত হল', category: 'male_hall', lat: 22.4732601, lng: 91.7925153, verified: true },
  { id: 'suhrawardy_hall', name: 'সোহরাওয়ার্দী হল', category: 'male_hall', lat: 22.47449, lng: 91.7935898, verified: true, aliases: ['সোহরাওয়ার্দী', 'সোহরাওয়ার্দী মোড়'] },
  { id: 'alaol_hall', name: 'আলাওল হল', category: 'male_hall', lat: 22.477905, lng: 91.793909, verified: true, aliases: ['আলাওল (রাস্তার গেইট)'] },
  { id: 'af_rahman_hall', name: 'এ এফ রহমান হল', category: 'male_hall', lat: 22.4775314, lng: 91.7924931, verified: true, aliases: ['এ.এফ রহমান হল', 'এফ আর'] },
  { id: 'abdur_rab_hall', name: 'শহীদ আব্দুর রব হল', category: 'male_hall', lat: 22.4741697, lng: 91.7853997, verified: true, aliases: ['আব্দুর রব হল'] },
  { id: 'farhad_hossain_hall', name: 'শহীদ ফরহাদ হোসেন হল', category: 'male_hall', lat: 22.4774013, lng: 91.7839369, verified: true, aliases: ['শহীদ ফরহাদ হল', 'ফরহাদ হল'] },
  { id: 'atish_dipankar_hall', name: 'অতীশ দীপঙ্কর হল', category: 'male_hall', lat: 22.4783199, lng: 91.7840442, verified: true, aliases: ['অতীশ দীপংকর হল'] },
  { id: 'surya_sen_hall', name: 'মাস্টারদা সূর্য সেন হল', category: 'male_hall', lat: 22.4606477, lng: 91.7962288, verified: true },

  // Female Halls
  { id: 'pritilata_hall', name: 'প্রীতিলতা হল', category: 'female_hall', lat: 22.4677564, lng: 91.7888691, verified: true },
  { id: 'shamsun_nahar_hall', name: 'শামসুন নাহার হল', category: 'female_hall', lat: 22.4688343, lng: 91.7888322, verified: true },
  { id: 'khaleda_zia_hall', name: 'বেগম খালেদা জিয়া হল', category: 'female_hall', lat: 22.4690999, lng: 91.7900948, verified: true, aliases: ['খালেদা জিয়া হল (উপরে)', 'দেশনেত্রী বেগম খালেদা জিয়া হল (উপরে)'] },
  { id: 'bijoy_24_hall', name: 'বিজয়-২৪ হল', category: 'female_hall', lat: 22.4696247, lng: 91.7882556, verified: true },
  { id: 'faizunnesa_hall', name: 'নওয়াব ফয়জুন্নেসা হল', category: 'female_hall', lat: 22.4656849, lng: 91.7896161, verified: true, aliases: ['ফয়জুন্নেসা', 'ফয়জুন্নেসা হল'] },

  // Additional PDF Route Names (unverified coordinates: null, null)
  { id: 'chaksu', name: 'চাকসু', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'godown_3', name: '৩ নং গোডাউন', category: 'official_route', lat: null, lng: null, verified: false, aliases: ['৩নং গোডাউন'] },
  { id: 'social_main_gate', name: 'সমাজবিজ্ঞান মেইন গেইট', category: 'official_route', lat: null, lng: null, verified: false, aliases: ['সমাজবিজ্ঞান (মেইন গেইট)', 'সমাজবিজ্ঞান'] },
  { id: 'social_east_gate', name: 'সমাজবিজ্ঞান পূর্ব গেইট', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'new_arts', name: 'নতুন কলা', category: 'official_route', lat: null, lng: null, verified: false, aliases: ['নতুন কলা ফ্যাকাল্টি'] },
  { id: 'old_arts', name: 'পুরাতন কলা', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'science_east_gate', name: 'সাইন্স ফ্যাকাল্টি পূর্ব গেইট', category: 'official_route', lat: null, lng: null, verified: false, aliases: ['বিজ্ঞান (পূর্ব)', 'সায়েন্স ফ্যাকাল্টি (পূর্ব গেইট)'] },
  { id: 'science_west', name: 'সাইন্স (পশ্চিম)', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'south_campus_mosque', name: 'দক্ষিণ ক্যাম্পাস মসজিদ', category: 'official_route', lat: null, lng: null, verified: false, aliases: ['সাউথ ক্যাম্পাস মসজিদ'] },
  { id: 'nipobon_school', name: 'নিপবন স্কুল', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'proctor_office', name: 'প্রক্টর অফিস', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'green_house', name: 'গ্রীন হাউজ', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'madan_fakir_mazar', name: 'মদন ফকির মাজার', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'central_field', name: 'সেন্ট্রাল ফিল্ড', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'gymnasium', name: 'জিমনেসিয়াম', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'forestry_route', name: 'ফরেস্ট্রি', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'panir_kul_turf', name: 'পানির কূল (টার্ফ)', category: 'official_route', lat: null, lng: null, verified: false },
  { id: 'rail_gate', name: 'রেইল গেইট', category: 'official_route', lat: null, lng: null, verified: false },
];

export function hasVerifiedCoords(loc: CampusLocation | null | undefined): loc is CampusLocation & { lat: number; lng: number } {
  return Boolean(loc && loc.verified && loc.lat !== null && loc.lng !== null && Number.isFinite(loc.lat) && Number.isFinite(loc.lng));
}
