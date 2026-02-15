"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Database, AlertTriangle, Cloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { MOCK_DATASETS } from "@/lib/agents/agentic-dqm/data/mocks";

interface DatasetSelectorProps {
    activeDatasetId: string;
    onSelect: (datasetId: string) => void;
}

export function DatasetSelector({ activeDatasetId, onSelect }: DatasetSelectorProps) {
    const [open, setOpen] = useState(false);

    const activeDataset = MOCK_DATASETS.find(d => d.id === activeDatasetId) || MOCK_DATASETS[0];

    const ingestionDatasets = MOCK_DATASETS.filter(d => d.source === 'Ingestion Pipeline');
    const marketplaceDatasets = MOCK_DATASETS.filter(d => d.source === 'Marketplace');

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" aria-expanded={open} className="w-[300px] justify-between border-slate-300 dark:border-slate-700">
                    <div className="flex items-center gap-2 truncate">
                        {activeDataset.source === 'Ingestion Pipeline' ? (
                            <Database className="h-4 w-4 text-amber-500" />
                        ) : (
                            <Cloud className="h-4 w-4 text-blue-500" />
                        )}
                        <span className="font-semibold truncate">{activeDataset.name}</span>
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0">
                <Command>
                    <CommandInput placeholder="Search datasets..." />
                    <CommandList>
                        <CommandEmpty>No dataset found.</CommandEmpty>

                        <CommandGroup heading="Pending Ingestion">
                            {ingestionDatasets.map((dataset) => (
                                <CommandItem
                                    key={dataset.id}
                                    value={dataset.name}
                                    onSelect={() => {
                                        onSelect(dataset.id);
                                        setOpen(false);
                                    }}
                                >
                                    <Check className={cn("mr-2 h-4 w-4", activeDatasetId === dataset.id ? "opacity-100" : "opacity-0")} />
                                    <div className="flex flex-col">
                                        <span>{dataset.name}</span>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-[10px] border-amber-200 bg-amber-50 text-amber-700">Pending</Badge>
                                            {dataset.riskLevel === 'High' && (
                                                <span className="flex items-center text-[10px] text-red-600 font-medium">
                                                    <AlertTriangle className="h-3 w-3 mr-1" /> High Risk
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>

                        <CommandSeparator />

                        <CommandGroup heading="Marketplace Assets">
                            {marketplaceDatasets.map((dataset) => (
                                <CommandItem
                                    key={dataset.id}
                                    value={dataset.name}
                                    onSelect={() => {
                                        onSelect(dataset.id);
                                        setOpen(false);
                                    }}
                                >
                                    <Check className={cn("mr-2 h-4 w-4", activeDatasetId === dataset.id ? "opacity-100" : "opacity-0")} />
                                    <div className="flex flex-col">
                                        <span>{dataset.name}</span>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-[10px] border-blue-200 bg-blue-50 text-blue-700">{dataset.status}</Badge>
                                        </div>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
