"use client";

import { Chat as ChatState } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { createContext, useContext, useState, type ReactNode } from "react";
import { MESSAGES_SENT_TO_MODEL } from "@/lib/chat/limits";

/**
 * The request body: only the messages the server will use, so a long chat
 * never hits the server's message or body-size limits.
 */
export function chatRequestBody(messages: UIMessage[]) {
  return { messages: messages.slice(-MESSAGES_SENT_TO_MODEL) };
}

function createChat() {
  return new ChatState<UIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest: ({ messages }) => ({
        body: chatRequestBody(messages),
      }),
    }),
    onError: (error) => {
      if (process.env.NODE_ENV === "development") {
        console.error("[chat]", error);
      }
    },
  });
}

const ChatContext = createContext<ChatState<UIMessage> | null>(null);

type PopupState = readonly [open: boolean, setOpen: (open: boolean) => void];
const PopupContext = createContext<PopupState | null>(null);

/**
 * One conversation for the whole page, so the chat section and the floating
 * popup show the same messages.
 */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [chat] = useState(createChat);
  const [popupOpen, setPopupOpen] = useState(false);
  return (
    <ChatContext.Provider value={chat}>
      <PopupContext.Provider value={[popupOpen, setPopupOpen]}>
        {children}
      </PopupContext.Provider>
    </ChatContext.Provider>
  );
}

/** Whether the floating chat window is open, shared across the page. */
export function usePopupOpen(): PopupState {
  const shared = useContext(PopupContext);
  const [open, setOpen] = useState(false);
  return shared ?? [open, setOpen];
}

/** The page's shared conversation, or a conversation of its own outside a ChatProvider. */
export function useChatState(): ChatState<UIMessage> {
  const shared = useContext(ChatContext);
  const [own] = useState(() => shared ?? createChat());
  return shared ?? own;
}
