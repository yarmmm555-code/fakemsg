(function (exports) {
  "use strict";

  const { registerCommand } = vendetta.commands;
  const { findByProps, findByStoreName } = vendetta.metro;

  const FluxDispatcher = findByProps("dispatch", "subscribe");
  const UserStore = findByStoreName("UserStore");
  const UserFetcher = findByProps("getUser", "fetchCurrentUser");

  let unregister;

  const fakeId = () => String(Date.now() - 1420070400000) + "000000";

  const plugin = {
    onLoad() {
      unregister = registerCommand({
        name: "fake",
        displayName: "fake",
        description: "Local fake message",
        displayDescription: "رسالة محلية بإسم شخص",
        applicationId: "-1",
        inputType: 1,
        type: 1,
        options: [
          {
            name: "id",
            displayName: "id",
            description: "User ID",
            displayDescription: "ايدي الشخص",
            type: 3,
            required: true,
          },
          {
            name: "msg",
            displayName: "msg",
            description: "Message",
            displayDescription: "الرسالة",
            type: 3,
            required: true,
          },
        ],
        async execute(args, ctx) {
          const id = args.find((a) => a.name === "id").value.trim();
          const msg = args.find((a) => a.name === "msg").value;

          let user = UserStore.getUser(id);
          if (!user) {
            try {
              user = await UserFetcher.getUser(id);
            } catch (e) {
              return { content: "❌ ما لقيت هذا الايدي" };
            }
          }

          FluxDispatcher.dispatch({
            type: "MESSAGE_CREATE",
            channelId: ctx.channel.id,
            optimistic: false,
            isPushNotification: false,
            message: {
              id: fakeId(),
              type: 0,
              content: msg,
              channel_id: ctx.channel.id,
              author: {
                id: user.id,
                username: user.username,
                global_name: user.globalName,
                discriminator: user.discriminator,
                avatar: user.avatar,
                bot: false,
              },
              attachments: [],
              embeds: [],
              mentions: [],
              mention_roles: [],
              mention_everyone: false,
              pinned: false,
              tts: false,
              flags: 0,
              components: [],
              timestamp: new Date().toISOString(),
              edited_timestamp: null,
            },
          });
        },
      });
    },
    onUnload() {
      if (unregister) unregister();
    },
  };

  exports.default = plugin;
  Object.defineProperty(exports, "__esModule", { value: true });
  return exports;
})({});
