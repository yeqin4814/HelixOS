// @vitest-environment jsdom
import React from "react"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { IEPImportModal } from "@/components/features/evidence-center/IEPImportModal"

// Mock the hook from the new domain package
const mockPullIEP = vi.fn();
vi.mock("@helix/evidence-center", () => ({
    useIEPIntegration: () => ({
        pullIEP: mockPullIEP,
        availableTAs: ["Oncology", "Respiratory"],
        availableProducts: ["Jemperli", "Trelegy"]
    })
}));

// Mock Radix Select components as they can be tricky in JSDOM
vi.mock("@/components/atomic/select", () => ({
    Select: ({ children, onValueChange }: any) => (
        <div data-testid="mock-select">
            {React.Children.map(children, child => 
                React.isValidElement(child) ? React.cloneElement(child as any, { onValueChange }) : child
            )}
        </div>
    ),
    SelectTrigger: ({ children }: any) => <button>{children}</button>,
    SelectGroup: ({ children, onValueChange }: any) => (
        <div data-testid="select-group">
            {React.Children.map(children, child => 
                React.isValidElement(child) ? React.cloneElement(child as any, { onSelect: onValueChange }) : child
            )}
        </div>
    ),
    SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,
    SelectContent: ({ children, onValueChange }: any) => (
        <div data-testid="select-content">
            {React.Children.map(children, child => 
                React.isValidElement(child) ? React.cloneElement(child as any, { onValueChange }) : child
            )}
        </div>
    ),
    SelectItem: ({ children, value, onSelect }: any) => (
        <div data-testid={`select-item-${value}`} onClick={() => onSelect?.(value)}>{children}</div>
    ),
}));

// Mock Dialog components
vi.mock("@/components/atomic/dialog", () => ({
    Dialog: ({ children, open }: any) => open ? <div>{children}</div> : null,
    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <div>{children}</div>,
    DialogDescription: ({ children }: any) => <div>{children}</div>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

describe("IEPImportModal", () => {
    const mockOnImport = vi.fn();
    const mockOnClose = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders the modal when isOpen is true", () => {
        render(
            <IEPImportModal 
                isOpen={true} 
                onClose={mockOnClose} 
                onImport={mockOnImport} 
            />
        );

        expect(screen.getByText("Sync IEP")).toBeTruthy();
        expect(screen.getByText("Therapeutic Area")).toBeTruthy();
        expect(screen.getByText("Product Asset")).toBeTruthy();
    });

    it("enables the fetch button after selection", async () => {
        render(
            <IEPImportModal 
                isOpen={true} 
                onClose={mockOnClose} 
                onImport={mockOnImport} 
            />
        );

        const fetchButton = screen.getByText("Fetch Latest IEP");
        expect((fetchButton.closest('button') as HTMLButtonElement).disabled).toBe(true);

        // Click TA item
        const taItem = screen.getByTestId("select-item-Oncology");
        fireEvent.click(taItem);

        // Click Product item
        const productItem = screen.getByTestId("select-item-Jemperli");
        fireEvent.click(productItem);

        // Now it should be enabled
        await waitFor(() => {
            expect((fetchButton.closest('button') as HTMLButtonElement).disabled).toBe(false);
        });
    });
});
