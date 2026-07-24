import type { CSSProperties } from "react";
import { Message } from "./message";
import type { MessageProps } from "./message";
import type { LegacyAttachmentData } from "./types";
import { merge_classes } from "./utils";

export type LegacyAttachmentProps = {
  /** The object from a Slack message's `attachments` array. */
  attachment: LegacyAttachmentData;
  /** Data used to resolve users, channels, and user groups in nested blocks. */
  data?: MessageProps["data"];
  /** Custom render hooks used by nested blocks. */
  hooks?: MessageProps["hooks"];
  theme?: MessageProps["theme"];
  className?: string;
  style?: CSSProperties;
  unstyled?: boolean;
};

const namedColors: Record<string, string> = {
  good: "#2eb67d",
  warning: "#ecb22e",
  danger: "#e01e5a",
};

const getAttachmentColor = (color?: string) => {
  if (!color) return undefined;

  const normalized = color.trim().toLowerCase();
  if (namedColors[normalized]) return namedColors[normalized];

  const hex = normalized.startsWith("#") ? normalized.slice(1) : normalized;
  return /^[0-9a-f]{3}([0-9a-f]{3}|[0-9a-f]{5})?$/.test(hex) ? `#${hex}` : undefined;
};

const getTimestamp = (timestamp?: string | number) => {
  if (timestamp === undefined) return undefined;

  const seconds = Number(timestamp);
  return Number.isFinite(seconds) ? new Date(seconds * 1000) : undefined;
};

/**
 * Renders Slack's legacy attachment shell while using Block Kit for its
 * nested `blocks` content when present.
 */
export const LegacyAttachment = (props: LegacyAttachmentProps) => {
  const { attachment, data, hooks, theme, className = "", style, unstyled = false } = props;
  const {
    author_icon,
    author_link,
    author_name,
    author_subname,
    blocks,
    channel_id,
    footer,
    footer_icon,
    pretext,
    title,
    title_link,
  } = attachment;
  const author = author_subname || author_name;
  const color = getAttachmentColor(attachment.color);
  const channelName = data?.channels?.find((channel) => channel.id === channel_id)?.name;
  const channelLabel = channelName?.replace(/^#/, "");

  return (
    <article
      id="slack_blocks_to_jsx"
      data-theme={theme}
      className={merge_classes([
        "slack_blocks_to_jsx__legacy_attachment pl-[14px] py-0.5",
        className,
      ])}
      style={{
        position: "relative",
        paddingLeft: "14px",
        ...style,
      }}
    >
      {color && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: "4px",
            borderRadius: "4px",
            backgroundColor: color,
          }}
        />
      )}
      {pretext && <p className="mb-1 whitespace-pre-wrap">{pretext}</p>}

      {author && (
        <div className="mb-1 flex items-center gap-1.5 text-sm">
          {author_icon && <img src={author_icon} alt="" className="h-4 w-4 rounded-sm" />}
          {author_link ? (
            <a href={author_link} target="_blank" rel="noopener noreferrer" className="font-semibold">
              {author}
            </a>
          ) : (
            <span className="font-semibold">{author}</span>
          )}
        </div>
      )}

      {title && (
        <div className="mb-1 text-base font-semibold">
          {title_link ? (
            <a href={title_link} target="_blank" rel="noopener noreferrer">
              {title}
            </a>
          ) : (
            title
          )}
        </div>
      )}

      {blocks?.length ? (
        <Message
          blocks={blocks}
          name={author || "Slack attachment"}
          logo={author_icon || ""}
          time={getTimestamp(attachment.ts)}
          data={data}
          hooks={hooks}
          theme={theme}
          unstyled={unstyled}
          withoutWrapper
          scopeId={false}
          showBlockKitDebug={false}
        />
      ) : (
        <LegacyAttachmentFallback attachment={attachment} />
      )}

      {(footer || channelLabel) && (
        <div className="mt-1 flex items-center gap-1.5 text-xs text-black-secondary dark:text-dark-text-secondary">
          {footer_icon && <img src={footer_icon} alt="" className="h-4 w-4 rounded-sm" />}
          {footer && <span>{footer}</span>}
          {channelLabel && <span>#{channelLabel}</span>}
        </div>
      )}
    </article>
  );
};

const LegacyAttachmentFallback = ({ attachment }: { attachment: LegacyAttachmentData }) => (
  <div className="flex gap-3">
    <div className="min-w-0 flex-1">
      {attachment.text && <p className="whitespace-pre-wrap">{attachment.text}</p>}
      {!!attachment.fields?.length && (
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
          {attachment.fields.map((field, index) => (
            <div key={index} className={field.short ? "" : "col-span-2"}>
              {field.title && <div className="font-semibold">{field.title}</div>}
              {field.value && <div className="whitespace-pre-wrap">{field.value}</div>}
            </div>
          ))}
        </div>
      )}
      {attachment.image_url && (
        <img src={attachment.image_url} alt="" className="mt-2 max-h-[500px] max-w-full" />
      )}
    </div>
    {attachment.thumb_url && <img src={attachment.thumb_url} alt="" className="h-[75px] w-[75px] object-cover" />}
  </div>
);
