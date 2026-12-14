import { useGlobalData } from "../../../store";
import { SlackUserGroupMentionSubElement } from "../types";

type Props = {
  element: SlackUserGroupMentionSubElement;
};

export const SlackUserGroupMention = (props: Props) => {
  const { element } = props;
  const { hooks, user_groups } = useGlobalData();

  const [raw_id = element.value, raw_handle] = element.value.split("|");
  const fallback_label = raw_handle?.replace(/^@/, "");
  const group = user_groups.find(
    (u) =>
      u.id === raw_id ||
      u.name === raw_id ||
      (u.handle !== undefined && (u.handle === raw_id || u.handle === fallback_label)),
  );
  const label = group?.name || fallback_label || raw_id;

  if (hooks.usergroup) return <>{hooks.usergroup(group || { id: raw_id, name: label })}</>;

  return (
    <span data-usergroup-id={group?.id || raw_id} className="slack_user_group">
      @{label}
    </span>
  );
};
