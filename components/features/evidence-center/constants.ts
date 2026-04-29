import { 
    LayoutGrid, 
    Binary, 
    Database,
    Layers,
    FileText,
    ShieldCheck
} from "lucide-react";
import { WorkbenchTab } from "./WorkbenchHeader";

export const WORKBENCH_TABS: WorkbenchTab[] = [
    { id: 'canvas', label: 'Study Canvas', icon: LayoutGrid },
    { id: 'sandbox', label: 'Data Sandbox', icon: Database },
    { id: 'causal', label: 'Inference Engine', icon: Binary },
    { id: 'gaps', label: 'Gap Hub', icon: Layers },
    { id: 'governance', label: 'Governance', icon: ShieldCheck },
    { id: 'reporting', label: 'Reporting', icon: FileText },
];
