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

        fireEvent.click(screen.getByRole("combobox", { name: /select therapeutic area/i }));
        fireEvent.click(screen.getByRole("button", { name: /^oncology$/i }));

        fireEvent.click(screen.getByRole("combobox", { name: /select product asset/i }));
        fireEvent.click(screen.getByRole("button", { name: /^jemperli$/i }));

        // Now it should be enabled
        await waitFor(() => {
            expect((fetchButton.closest('button') as HTMLButtonElement).disabled).toBe(false);
        });
    });
});
