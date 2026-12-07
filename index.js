(function (exports) {
  "use strict";

  const { registerCommand } = vendetta.commands;
  const { findByProps, findByStoreName } = vendetta.metro;

  const FluxDispatcher = findByProps("dispatch", "subscribe");
  const UserStore = findByStoreName("UserStore");
  const MessageStore = findByStoreName("MessageStore");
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
          {
            name: "reply",
            displayName: "reply",
            description: "Message ID to reply to",
            displayDescription: "ايدي رسالة للرد عليها (اختياري)",
            type: 3,
            required: false,
          },
        ],
        async execute(args, ctx) {
          const get = (n) => args.find((a) => a.name === n)?.value;
          const id = String(get("id") ?? "").trim();
          const msg = String(get("msg") ?? "");
          const replyId = get("reply") ? String(get("reply")).trim() : null;

          let user = UserStore.getUser(id);
          if (!user) {
            try {
              user = await UserFetcher.getUser(id);
            } catch (e) {
              return { content: "❌ ما لقيت هذا الايدي" };
            }
          }

          const me = UserStore.getCurrentUser();
          let replyData = {};
          let mentions = [];

          if (replyId) {
            const refMsg = MessageStore.getMessage(ctx.channel.id, replyId);
            if (refMsg) {
              replyData = {
                type: 19,
                message_reference: {
                  message_id: replyId,
                  channel_id: ctx.channel.id,
                  guild_id: ctx.guild?.id,
                },
                referenced_message: refMsg,
              };

              // لو الرسالة المردود عليها رسالتك، يطلع الشعاع الأصفر
              if (refMsg.author?.id === me.id) {
                mentions = [
                  {
                    id: me.id,
                    username: me.username,
                    global_name: me.globalName,
                    discriminator: me.discriminator,
                    avatar: me.avatar,
                    bot: false,
                  },
                ];
              }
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
              mentions: mentions,
              mention_roles: [],
              mention_everyone: false,
              pinned: false,
              tts: false,
              flags: 0,
              components: [],
              timestamp: new Date().toISOString(),
              edited_timestamp: null,
              ...replyData,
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
