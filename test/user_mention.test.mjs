import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { Message } from "../dist/index.mjs";

const render = (blocks, data, hooks) =>
  ReactDOMServer.renderToStaticMarkup(
    React.createElement(Message, {
      logo: "logo.png",
      name: "Tester",
      theme: "light",
      data,
      hooks,
      blocks,
    }),
  );

test("mrkdwn user mention displays display_name when present", () => {
  const out = render(
    [{ type: "section", text: { type: "mrkdwn", text: "Hello <@U123>" } }],
    { users: [{ id: "U123", name: "jdoe", display_name: "John Doe" }] },
  );
  assert.match(out, /@John Doe/);
  assert.doesNotMatch(out, /@jdoe/);
});

test("mrkdwn user mention falls back to name when display_name is absent or blank", () => {
  const out = render(
    [{ type: "section", text: { type: "mrkdwn", text: "Hi <@U1> and <@U2>" } }],
    {
      users: [
        { id: "U1", name: "alice" },
        { id: "U2", name: "bob", display_name: "   " },
      ],
    },
  );
  assert.match(out, /@alice/);
  assert.match(out, /@bob/);
});

test("mrkdwn user mention falls back to user_id when user is not found", () => {
  const out = render([{ type: "section", text: { type: "mrkdwn", text: "Ping <@U999>" } }], {
    users: [],
  });
  assert.match(out, /@U999/);
});

test("rich_text user mention displays display_name and falls back to name or user_id", () => {
  const out = render(
    [
      {
        type: "rich_text",
        elements: [
          {
            type: "rich_text_section",
            elements: [
              { type: "user", user_id: "U1" },
              { type: "text", text: " " },
              { type: "user", user_id: "U2" },
              { type: "text", text: " " },
              { type: "user", user_id: "U3" },
            ],
          },
        ],
      },
    ],
    {
      users: [
        { id: "U1", name: "jdoe", display_name: "John Doe" },
        { id: "U2", name: "alice", display_name: "" },
      ],
    },
  );
  assert.match(out, /@John Doe/);
  assert.match(out, /@alice/);
  assert.match(out, /@U3/);
});

test("hooks.user receives display_name", () => {
  const out = render(
    [{ type: "section", text: { type: "mrkdwn", text: "Hello <@U123>" } }],
    { users: [{ id: "U123", name: "jdoe", display_name: "John Doe" }] },
    {
      user: (user) =>
        React.createElement(
          "strong",
          { "data-display": user.display_name },
          `@${user.display_name || user.name}`,
        ),
    },
  );
  assert.match(out, /data-display="John Doe"/);
  assert.match(out, /@John Doe/);
});

test("mrkdwn user group mention parses <!subteam^ID|@handle> without turning into mailto", () => {
  const out = render(
    [{ type: "section", text: { type: "mrkdwn", text: "Hello <!subteam^S123456|@engineering>" } }],
    { user_groups: [{ id: "S123456", name: "Engineering Team", handle: "engineering" }] },
  );
  assert.match(out, /class="slack_user_group"/);
  assert.match(out, /data-usergroup-id="S123456"/);
  assert.match(out, /@Engineering Team/);
  assert.doesNotMatch(out, /mailto:/);
});

test("mrkdwn user group mention falls back to handle without duplicate @ when group is not in data", () => {
  const out = render(
    [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "Ping <!subteam^S111|@design> and <!subteam^S222|ops> and <!subteam^S333>",
        },
      },
    ],
    { user_groups: [] },
  );
  assert.match(out, /data-usergroup-id="S111"[^>]*>@design<\/span>/);
  assert.match(out, /data-usergroup-id="S222"[^>]*>@ops<\/span>/);
  assert.match(out, /data-usergroup-id="S333"[^>]*>@S333<\/span>/);
  assert.doesNotMatch(out, /@@/);
  assert.doesNotMatch(out, /mailto:/);
});

test("mrkdwn user group mention works inside strikethrough", () => {
  const out = render(
    [{ type: "section", text: { type: "mrkdwn", text: "~<!subteam^S123456|@engineering>~" } }],
    { user_groups: [{ id: "S123456", name: "Engineering Team" }] },
  );
  assert.match(out, /<s><span data-usergroup-id="S123456" class="slack_user_group">@Engineering Team<\/span><\/s>/);
});

test("rich_text usergroup mention resolves by id or handle", () => {
  const out = render(
    [
      {
        type: "rich_text",
        elements: [
          {
            type: "rich_text_section",
            elements: [{ type: "usergroup", usergroup_id: "S123456" }],
          },
        ],
      },
    ],
    { user_groups: [{ id: "S123456", name: "Engineering Team", handle: "engineering" }] },
  );
  assert.match(out, /data-usergroup-id="S123456"/);
  assert.match(out, /@Engineering Team/);
});
