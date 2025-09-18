import { NextApiRequest, NextApiResponse } from "next";
import { generateRandomAlphanumeric } from "@/lib/util";

import { AccessToken } from "livekit-server-sdk";
import { RoomAgentDispatch, RoomConfiguration } from "@livekit/protocol";
import type { AccessTokenOptions, VideoGrant } from "livekit-server-sdk";
import { TokenResult } from "../../lib/types";

const apiKey = process.env.LIVEKIT_API_KEY;
const apiSecret = process.env.LIVEKIT_API_SECRET;

const createToken = (
  userInfo: AccessTokenOptions,
  grant: VideoGrant,
  agentName?: string
) => {
  console.log("Creating token with agent name:", agentName);

  const at = new AccessToken(apiKey, apiSecret, userInfo);
  at.addGrant(grant);

  if (agentName) {
    console.log("Setting up explicit agent dispatch for:", agentName);
    try {
      const agentDispatch = new RoomAgentDispatch();
      agentDispatch.agentName = agentName;
      agentDispatch.metadata = '{"dispatched": true}';

      at.roomConfig = {
        agents: [agentDispatch],
      } as any;
      console.log("Agent dispatch configuration set successfully");
    } catch (error) {
      console.error("Error setting up agent dispatch:", error);
      throw error;
    }
  } else {
    console.log("No agent name provided, using automatic dispatch");
  }

  return at.toJwt();
};

export default async function handleToken(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    console.log("=== TOKEN REQUEST DEBUG ===");
    console.log("Request body:", JSON.stringify(req.body, null, 2));

    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      res.status(405).end("Method Not Allowed");
      return;
    }
    if (!apiKey || !apiSecret) {
      res.statusMessage = "Environment variables aren't set up correctly";
      res.status(500).end();
      return;
    }

    const {
      roomName: roomNameFromBody,
      participantName: participantNameFromBody,
      participantId: participantIdFromBody,
      metadata: metadataFromBody,
      attributes: attributesFromBody,
      agentName: agentNameFromBody,
    } = req.body;

    console.log("Extracted agentName from body:", agentNameFromBody);

    const roomName =
      (roomNameFromBody as string) ||
      `room-${generateRandomAlphanumeric(4)}-${generateRandomAlphanumeric(4)}`;

    const identity =
      (participantIdFromBody as string) ||
      `identity-${generateRandomAlphanumeric(4)}`;

    const agentName =
      agentNameFromBody && agentNameFromBody.trim()
        ? agentNameFromBody.trim()
        : undefined;

    console.log("Final agentName for dispatch:", agentName);

    const jobMetadata = {
      agent_name: agentName || "customer_service",
      explicit_dispatch: !!agentName,
    };

    console.log("Job metadata:", jobMetadata);

    const metadata = metadataFromBody as string | undefined;
    const attributesStr = attributesFromBody as string | undefined;
    const attributes = attributesStr || {};

    const participantName = participantNameFromBody || identity;

    const grant: VideoGrant = {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canPublishData: true,
      canSubscribe: true,
      canUpdateOwnMetadata: true,
    };

    console.log("Creating token...");
    const token = await createToken(
      {
        identity,
        metadata: JSON.stringify(jobMetadata),
        attributes,
        name: participantName,
      },
      grant,
      agentName
    );

    console.log("Token created successfully");
    console.log("=== END TOKEN DEBUG ===");

    const result: TokenResult = {
      identity,
      accessToken: token,
    };

    res.status(200).json(result);
  } catch (e) {
    console.error("Token generation error:", e);
    res.statusMessage = (e as Error).message;
    res.status(500).end();
  }
}
