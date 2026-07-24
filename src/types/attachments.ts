import { Block } from "./layout";

/**
 * A legacy Slack secondary message attachment, as returned in a message's
 * `attachments` array. Attachments can contain modern Block Kit `blocks`.
 */
export type LegacyAttachmentData = {
  fallback?: string;
  color?: string;
  pretext?: string;
  author_id?: string;
  author_subname?: string;
  author_name?: string;
  author_link?: string;
  author_icon?: string;
  title?: string;
  title_link?: string;
  text?: string;
  fields?: Array<{
    title?: string;
    value?: string;
    short?: boolean;
  }>;
  image_url?: string;
  thumb_url?: string;
  footer?: string;
  footer_icon?: string;
  ts?: string | number;
  channel_id?: string;
  from_url?: string;
  mrkdwn_in?: string[];
  blocks?: Block[];
};
