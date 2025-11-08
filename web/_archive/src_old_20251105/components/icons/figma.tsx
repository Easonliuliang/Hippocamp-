import { memo } from "react";
import { cn } from "../../utils/cn";

type IconProps = {
  className?: string;
  title?: string;
};

function createIcon(raw: string) {
  const IconComponent = ({ className, title }: IconProps) => (
    <span
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
      className={cn("inline-block leading-none", className)}
      dangerouslySetInnerHTML={{ __html: raw }}
    />
  );
  IconComponent.displayName = "SvgIcon";
  return memo(IconComponent);
}

import iconNewChat from "../../assets/icons/figma/icon-new-chat.svg?raw";
import iconHistory from "../../assets/icons/figma/icon-history.svg?raw";
import iconSettings from "../../assets/icons/figma/icon-settings.svg?raw";
import iconAddExtension from "../../assets/icons/figma/icon-add-extension.svg?raw";
import iconSend from "../../assets/icons/figma/icon-send.svg?raw";
import iconChevronDown from "../../assets/icons/figma/icon-chevron-down.svg?raw";
import iconSparkles from "../../assets/icons/figma/icon-sparkles.svg?raw";
import iconTrash from "../../assets/icons/figma/icon-trash.svg?raw";
import iconWriteMemory from "../../assets/icons/figma/icon-write-memory.svg?raw";
import iconRecall from "../../assets/icons/figma/icon-recall.svg?raw";
import iconDetails from "../../assets/icons/figma/icon-details.svg?raw";
import iconFilter from "../../assets/icons/figma/icon-filter.svg?raw";
import iconObserver from "../../assets/icons/figma/icon-observer.svg?raw";
import iconMemory from "../../assets/icons/figma/icon-memory.svg?raw";
import iconBrain from "../../assets/icons/figma/icon-brain.svg?raw";
import iconTag from "../../assets/icons/figma/icon-tag.svg?raw";
import iconLayers from "../../assets/icons/figma/icon-layers.svg?raw";

export const NewChatIcon = createIcon(iconNewChat);
export const HistoryIcon = createIcon(iconHistory);
export const SettingsIcon = createIcon(iconSettings);
export const AddExtensionIcon = createIcon(iconAddExtension);
export const SendIcon = createIcon(iconSend);
export const ChevronDownIcon = createIcon(iconChevronDown);
export const SparklesIcon = createIcon(iconSparkles);
export const TrashIcon = createIcon(iconTrash);
export const WriteMemoryIcon = createIcon(iconWriteMemory);
export const RecallIcon = createIcon(iconRecall);
export const DetailsIcon = createIcon(iconDetails);
export const FilterIcon = createIcon(iconFilter);
export const ObserverIcon = createIcon(iconObserver);
export const MemoryIcon = createIcon(iconMemory);
export const BrainIcon = createIcon(iconBrain);
export const TagIcon = createIcon(iconTag);
export const LayersIcon = createIcon(iconLayers);
