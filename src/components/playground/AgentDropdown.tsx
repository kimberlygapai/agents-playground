import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { CheckIcon, ChevronIcon } from "./icons";
import { useConfig } from "@/hooks/useConfig";
import { useState } from "react";

type AgentType = "agent";
const agentOptions = ["customer_service", "interviewer", "travel_assistant"];

type AgentValue = {
  title: string;
  type: AgentType;
  key: string;
};

const agentDropdown: AgentValue[] = agentOptions.map((agent) => ({
  title: agent.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  type: "agent",
  key: agent,
}));

export const AgentDropdown = () => {
  const { config, setUserSettings } = useConfig();
  const selectedAgent = config.settings.agent_type || agentDropdown[0].key;

  const handleSelect = (agent: AgentValue) => {
    const newSettings = { ...config.settings, agent_type: agent.key };
    setUserSettings(newSettings);
  };

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="group max-h-12 rounded-md hover:bg-gray-800 bg-gray-900 border-gray-800 p-1 pr-2 text-gray-100 my-auto text-sm flex gap-1 pl-2 py-1 h-full items-center">
        {agentDropdown.find((a) => a.key === selectedAgent)?.title ||
          "Select Agent"}
        <ChevronIcon />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-50 flex w-60 flex-col gap-0 overflow-hidden rounded text-gray-100 border border-gray-800 bg-gray-900 py-2 text-sm"
          sideOffset={5}
          collisionPadding={16}
        >
          {agentDropdown.map((agent) => {
            return (
              <DropdownMenu.Item
                key={agent.key}
                onSelect={() => handleSelect(agent)}
                className="flex max-w-full flex-row items-end gap-2 px-3 py-2 text-xs hover:bg-gray-800 cursor-pointer"
              >
                <div className="w-4 h-4 flex items-center">
                  {selectedAgent === agent.key && <CheckIcon />}
                </div>
                <span>{agent.title}</span>
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
