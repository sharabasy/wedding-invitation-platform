export type InvitationSettings = {
  id: string;

  groom_name_en: string;
  bride_name_en: string;

  groom_name_ar: string;
  bride_name_ar: string;

  quran_verse: string;

  intro_title: string;
  intro_subtitle: string;

  invitation_text: string;
  arabic_invitation_text: string;

  love_quote_ar: string;

  event_date: string;
  event_time: string;

  venue_name: string;
  maps_link: string;

  couple_image_url: string;
  audio_url: string;
  audio_start_time: number;

  settings_version: number;

  theme: string;
};