import type { Types } from "mongoose";
import type { Server } from "socket.io";

let io: Server | null = null;
let activeStatusSync:
  | ((userId: string, activeStatus: boolean) => Promise<void> | void)
  | null = null;

export const setSocketServer = (server: Server | null): void => {
  io = server;
};

export const setActiveStatusSyncHandler = (
  handler:
    | ((userId: string, activeStatus: boolean) => Promise<void> | void)
    | null
): void => {
  activeStatusSync = handler;
};

export const syncUserActiveStatus = async (
  userId: Types.ObjectId | string,
  activeStatus: boolean
): Promise<void> => {
  if (activeStatusSync) {
    await activeStatusSync(userId.toString(), activeStatus);
  }
};

export const getSocketServer = (): Server | null => io;

export const userRoom = (userId: Types.ObjectId | string): string =>
  `user:${userId.toString()}`;

export const emitToUser = (
  userId: Types.ObjectId | string,
  event: string,
  payload: unknown
): void => {
  io?.to(userRoom(userId)).emit(event, payload);
};

export const disconnectUser = (userId: Types.ObjectId | string): void => {
  io?.in(userRoom(userId)).disconnectSockets(true);
};
