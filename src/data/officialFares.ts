import type { OfficialFareEntry } from '../types';

/**
 * Official directional rickshaw fare list.
 * Source: চাকসু ও হল সংসদ-২০২৫-এর নির্ধারিত ক্যাম্পাস রিকশা ভাড়ার তালিকা
 *
 * IMPORTANT: Routes are strictly DIRECTIONAL. Never assume B -> A equals A -> B.
 */

interface RawRouteSpec {
  fromId: string;
  fromName: string;
  destinations: Array<[toId: string, toName: string, baseFare: number]>;
}

const RAW_DIRECTIONAL_FARES: RawRouteSpec[] = [
  {
    fromId: 'suhrawardy_hall',
    fromName: 'সোহরাওয়ার্দী হল',
    destinations: [
      ['zero_point', 'জিরো পয়েন্ট', 10],
      ['gate_2', '২ নং গেট', 10],
      ['shaheed_minar', 'শহীদ মিনার', 15],
      ['social_main_gate', 'সমাজবিজ্ঞান মেইন গেইট', 15],
      ['social_east_gate', 'সমাজবিজ্ঞান পূর্ব গেইট', 10],
      ['new_arts', 'নতুন কলা', 15],
      ['admin_building', 'প্রশাসনিক ভবন', 15],
      ['chaksu', 'চাকসু', 20],
      ['science_east_gate', 'সাইন্স ফ্যাকাল্টি পূর্ব গেইট', 20],
      ['marine_science_faculty', 'সামুদ্রিক বিজ্ঞান অনুষদ', 25],
      ['biology_faculty', 'জীববিজ্ঞান অনুষদ', 25],
    ],
  },
  {
    fromId: 'gate_2',
    fromName: '২ নং গেট',
    destinations: [
      ['godown_3', '৩ নং গোডাউন', 15],
      ['social_main_gate', 'সমাজবিজ্ঞান মেইন গেইট', 20],
      ['shaheed_minar', 'শহীদ মিনার', 20],
      ['old_arts', 'পুরাতন কলা', 25],
      ['admin_building', 'প্রশাসনিক ভবন', 25],
      ['central_library', 'কেন্দ্রীয় লাইব্রেরি', 25],
      ['chaksu', 'চাকসু', 25],
      ['abdur_rab_hall', 'শহীদ আব্দুর রব হল', 25],
      ['proctor_office', 'প্রক্টর অফিস', 25],
      ['farhad_hossain_hall', 'শহীদ ফরহাদ হোসেন হল', 30],
      ['atish_dipankar_hall', 'অতীশ দীপঙ্কর হল', 30],
      ['marine_science_faculty', 'সামুদ্রিক বিজ্ঞান অনুষদ', 30],
      ['science_west', 'সাইন্স (পশ্চিম)', 30],
      ['biology_faculty', 'জীববিজ্ঞান অনুষদ', 30],
      ['pritilata_hall', 'প্রীতিলতা হল', 25],
      ['shamsun_nahar_hall', 'শামসুন নাহার হল', 25],
      ['bijoy_24_hall', 'বিজয়-২৪ হল', 25],
      ['faizunnesa_hall', 'নওয়াব ফয়জুন্নেসা হল', 30],
      ['khaleda_zia_hall', 'বেগম খালেদা জিয়া হল', 30],
      ['botanical_garden', 'বোটানিক্যাল গার্ডেন', 40],
      ['south_campus_mosque', 'দক্ষিণ ক্যাম্পাস মসজিদ', 20],
      ['nipobon_school', 'নিপবন স্কুল', 20],
      ['af_rahman_hall', 'এ এফ রহমান হল', 10],
      ['alaol_hall', 'আলাওল হল', 10],
    ],
  },
  {
    fromId: 'zero_point',
    fromName: 'জিরো পয়েন্ট',
    destinations: [
      ['gate_2', '২ নং গেট', 15],
      ['shaheed_minar', 'শহীদ মিনার', 10],
      ['chaksu', 'চাকসু', 15],
      ['science_east_gate', 'সাইন্স ফ্যাকাল্টি পূর্ব গেইট', 15],
      ['biology_faculty', 'জীববিজ্ঞান অনুষদ', 25],
      ['marine_science_faculty', 'সামুদ্রিক বিজ্ঞান অনুষদ', 20],
      ['abdur_rab_hall', 'শহীদ আব্দুর রব হল', 15],
      ['admin_building', 'প্রশাসনিক ভবন', 15],
      ['new_arts', 'নতুন কলা', 15],
      ['farhad_hossain_hall', 'শহীদ ফরহাদ হোসেন হল', 25],
      ['atish_dipankar_hall', 'অতীশ দীপঙ্কর হল', 25],
      ['khaleda_zia_hall', 'বেগম খালেদা জিয়া হল', 20],
      ['faizunnesa_hall', 'নওয়াব ফয়জুন্নেসা হল', 20],
      ['botanical_garden', 'বোটানিক্যাল গার্ডেন', 30],
      ['forestry_route', 'ফরেস্ট্রি', 20],
      ['green_house', 'গ্রীন হাউজ', 10],
      ['madan_fakir_mazar', 'মদন ফকির মাজার', 10],
      ['south_campus_mosque', 'দক্ষিণ ক্যাম্পাস মসজিদ', 10],
      ['medical_center', 'মেডিকেল সেন্টার', 30],
      ['law_faculty', 'আইন অনুষদ', 30],
      ['central_field', 'সেন্ট্রাল ফিল্ড', 20],
      ['gymnasium', 'জিমনেসিয়াম', 20],
      ['social_main_gate', 'সমাজবিজ্ঞান মেইন গেইট', 15],
      ['suhrawardy_hall', 'সোহরাওয়ার্দী হল', 10],
      ['central_mosque', 'কেন্দ্রীয় মসজিদ', 10],
      ['af_rahman_hall', 'এ এফ রহমান হল', 10],
      ['alaol_hall', 'আলাওল হল', 10],
      ['gate_1', '১ নং গেট', 30],
      ['rail_gate', 'রেইল গেইট', 20],
      ['panir_kul_turf', 'পানির কূল (টার্ফ)', 15],
    ],
  },
  {
    fromId: 'abdur_rab_hall',
    fromName: 'শহীদ আব্দুর রব হল',
    destinations: [
      ['zero_point', 'জিরো পয়েন্ট', 15],
      ['gate_2', '২ নং গেট', 25],
      ['suhrawardy_hall', 'সোহরাওয়ার্দী হল', 15],
      ['shaheed_minar', 'শহীদ মিনার', 10],
      ['farhad_hossain_hall', 'শহীদ ফরহাদ হোসেন হল', 10],
      ['atish_dipankar_hall', 'অতীশ দীপঙ্কর হল', 10],
      ['chaksu', 'চাকসু', 10],
      ['science_east_gate', 'সাইন্স ফ্যাকাল্টি পূর্ব গেইট', 10],
      ['biology_faculty', 'জীববিজ্ঞান অনুষদ', 20],
      ['marine_science_faculty', 'সামুদ্রিক বিজ্ঞান অনুষদ', 20],
    ],
  },
  {
    fromId: 'farhad_hossain_hall',
    fromName: 'শহীদ ফরহাদ হোসেন হল',
    destinations: [
      ['zero_point', 'জিরো পয়েন্ট', 25],
      ['gate_2', '২ নং গেট', 30],
      ['suhrawardy_hall', 'সোহরাওয়ার্দী হল', 20],
      ['shaheed_minar', 'শহীদ মিনার', 15],
      ['chaksu', 'চাকসু', 20],
      ['science_east_gate', 'সাইন্স ফ্যাকাল্টি পূর্ব গেইট', 20],
      ['biology_faculty', 'জীববিজ্ঞান অনুষদ', 25],
      ['marine_science_faculty', 'সামুদ্রিক বিজ্ঞান অনুষদ', 25],
    ],
  },
  {
    fromId: 'atish_dipankar_hall',
    fromName: 'অতীশ দীপঙ্কর হল',
    destinations: [
      ['zero_point', 'জিরো পয়েন্ট', 25],
      ['gate_2', '২ নং গেট', 30],
      ['suhrawardy_hall', 'সোহরাওয়ার্দী হল', 20],
      ['shaheed_minar', 'শহীদ মিনার', 15],
      ['chaksu', 'চাকসু', 20],
      ['science_east_gate', 'সাইন্স ফ্যাকাল্টি পূর্ব গেইট', 20],
      ['biology_faculty', 'জীববিজ্ঞান অনুষদ', 25],
      ['marine_science_faculty', 'সামুদ্রিক বিজ্ঞান অনুষদ', 25],
    ],
  },
];

export const INITIAL_OFFICIAL_FARES: OfficialFareEntry[] = RAW_DIRECTIONAL_FARES.flatMap((group) =>
  group.destinations.map(([toId, toName, baseFare]) => ({
    id: `${group.fromId}__${toId}`,
    fromId: group.fromId,
    fromName: group.fromName,
    toId,
    toName,
    baseFare,
  })),
);
