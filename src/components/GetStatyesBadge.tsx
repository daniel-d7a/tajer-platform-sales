import { CheckCircle, XCircle } from "lucide-react";
import { Badge } from "./ui/badge";

interface GetStatusBadgeProps {
  isActive: boolean;
}

export default function GetStatusBadge({ isActive }: GetStatusBadgeProps) {
  const statusConfig = {
    active: {
      label: "Active",
      className: "bg-[#4c9b7a] hover:bg-[#4c9b7a]/80 text-white border-[#4c9b7a]",
      icon: CheckCircle,
    },
    inactive: {
      label: "Inactive", 
      className: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
      icon: XCircle,
    },
  };

  const config = isActive ? statusConfig.active : statusConfig.inactive;
  const IconComponent = config.icon;

  return (
    <Badge variant="secondary" className={config.className}>
      <IconComponent className="w-3 h-3 ml-1" />
      {config.label}
    </Badge>
  );
}