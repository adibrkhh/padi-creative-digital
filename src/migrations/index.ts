import * as migration_20261108_213308_initial_media from './20261108_213308_initial_media';
import * as migration_20261125_090000_access_control from './20261125_090000_access_control';
import * as migration_20261125_100000_users_auth from './20261125_100000_users_auth';
import * as migration_20261125_130640_c01_content from './20261125_130640_c01_content';
import * as migration_20261126_022927_c02a_site_sections from './20261126_022927_c02a_site_sections';
import * as migration_20261126_032820_m01_media_optimization from './20261126_032820_m01_media_optimization';
import * as migration_20261126_051258_c02b_clients_testimonials from './20261126_051258_c02b_clients_testimonials';
import * as migration_20261126_054352_c02b_orderable from './20261126_054352_c02b_orderable';
import * as migration_20261126_101038_c03a_packages from './20261126_101038_c03a_packages';
import * as migration_20261126_150000_f05_crm_leads from './20261126_150000_f05_crm_leads';
import * as migration_20261126_170000_f05b_crm_notes from './20261126_170000_f05b_crm_notes';
import * as migration_20261126_190000_f05c_lead_message_optional from './20261126_190000_f05c_lead_message_optional';
import * as migration_20261126_200000_c03b_articles from './20261126_200000_c03b_articles';
import * as migration_20261127_024424_p01_work from './20261127_024424_p01_work';
import * as migration_20261127_100000_p02_lead_package from './20261127_100000_p02_lead_package';
import * as migration_20261127_120000_o01_crm_assignment from './20261127_120000_o01_crm_assignment';
import * as migration_20261128_090000_o03_crm_delete from './20261128_090000_o03_crm_delete';
import * as migration_20261128_090116_c06_leadership from './20261128_090116_c06_leadership';
import * as migration_20261128_094409_c06b_leader_socials from './20261128_094409_c06b_leader_socials';
import * as migration_20261128_121148_c06c_people_list from './20261128_121148_c06c_people_list';
import * as migration_20261128_134021_c06d_media_subject from './20261128_134021_c06d_media_subject';
import * as migration_20261129_160841_p05_project_external_video from './20261129_160841_p05_project_external_video';
import * as migration_20261129_164204_p05b_project_video_source from './20261129_164204_p05b_project_video_source';

export const migrations = [
  {
    up: migration_20261108_213308_initial_media.up,
    down: migration_20261108_213308_initial_media.down,
    name: '20261108_213308_initial_media',
  },
  {
    up: migration_20261125_090000_access_control.up,
    down: migration_20261125_090000_access_control.down,
    name: '20261125_090000_access_control',
  },
  {
    up: migration_20261125_100000_users_auth.up,
    down: migration_20261125_100000_users_auth.down,
    name: '20261125_100000_users_auth',
  },
  {
    up: migration_20261125_130640_c01_content.up,
    down: migration_20261125_130640_c01_content.down,
    name: '20261125_130640_c01_content',
  },
  {
    up: migration_20261126_022927_c02a_site_sections.up,
    down: migration_20261126_022927_c02a_site_sections.down,
    name: '20261126_022927_c02a_site_sections',
  },
  {
    up: migration_20261126_032820_m01_media_optimization.up,
    down: migration_20261126_032820_m01_media_optimization.down,
    name: '20261126_032820_m01_media_optimization',
  },
  {
    up: migration_20261126_051258_c02b_clients_testimonials.up,
    down: migration_20261126_051258_c02b_clients_testimonials.down,
    name: '20261126_051258_c02b_clients_testimonials',
  },
  {
    up: migration_20261126_054352_c02b_orderable.up,
    down: migration_20261126_054352_c02b_orderable.down,
    name: '20261126_054352_c02b_orderable',
  },
  {
    up: migration_20261126_101038_c03a_packages.up,
    down: migration_20261126_101038_c03a_packages.down,
    name: '20261126_101038_c03a_packages',
  },
  {
    up: migration_20261126_150000_f05_crm_leads.up,
    down: migration_20261126_150000_f05_crm_leads.down,
    name: '20261126_150000_f05_crm_leads',
  },
  {
    up: migration_20261126_170000_f05b_crm_notes.up,
    down: migration_20261126_170000_f05b_crm_notes.down,
    name: '20261126_170000_f05b_crm_notes',
  },
  {
    up: migration_20261126_190000_f05c_lead_message_optional.up,
    down: migration_20261126_190000_f05c_lead_message_optional.down,
    name: '20261126_190000_f05c_lead_message_optional',
  },
  {
    up: migration_20261126_200000_c03b_articles.up,
    down: migration_20261126_200000_c03b_articles.down,
    name: '20261126_200000_c03b_articles',
  },
  {
    up: migration_20261127_024424_p01_work.up,
    down: migration_20261127_024424_p01_work.down,
    name: '20261127_024424_p01_work',
  },
  {
    up: migration_20261127_100000_p02_lead_package.up,
    down: migration_20261127_100000_p02_lead_package.down,
    name: '20261127_100000_p02_lead_package',
  },
  {
    up: migration_20261127_120000_o01_crm_assignment.up,
    down: migration_20261127_120000_o01_crm_assignment.down,
    name: '20261127_120000_o01_crm_assignment',
  },
  {
    up: migration_20261128_090000_o03_crm_delete.up,
    down: migration_20261128_090000_o03_crm_delete.down,
    name: '20261128_090000_o03_crm_delete',
  },
  {
    up: migration_20261128_090116_c06_leadership.up,
    down: migration_20261128_090116_c06_leadership.down,
    name: '20261128_090116_c06_leadership',
  },
  {
    up: migration_20261128_094409_c06b_leader_socials.up,
    down: migration_20261128_094409_c06b_leader_socials.down,
    name: '20261128_094409_c06b_leader_socials',
  },
  {
    up: migration_20261128_121148_c06c_people_list.up,
    down: migration_20261128_121148_c06c_people_list.down,
    name: '20261128_121148_c06c_people_list',
  },
  {
    up: migration_20261128_134021_c06d_media_subject.up,
    down: migration_20261128_134021_c06d_media_subject.down,
    name: '20261128_134021_c06d_media_subject',
  },
  {
    up: migration_20261129_160841_p05_project_external_video.up,
    down: migration_20261129_160841_p05_project_external_video.down,
    name: '20261129_160841_p05_project_external_video',
  },
  {
    up: migration_20261129_164204_p05b_project_video_source.up,
    down: migration_20261129_164204_p05b_project_video_source.down,
    name: '20261129_164204_p05b_project_video_source',
  },
];
