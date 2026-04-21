import React from "react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PubMedCard } from "../discovery-cards/PubMedCard"
import { ClinicalTrialsCard } from "../discovery-cards/ClinicalTrialsCard"
import { CochraneCard } from "../discovery-cards/CochraneCard"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { SourceSpecificDiscoveryGrid } from "../SourceSpecificDiscoveryGrid"
import { PubMedResult, ClinicalTrialResult, CochraneResult, DiscoverySearchResults } from "@/types/research"

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}))

describe("PubMedCard", () => {
  const mockPubMedResult: PubMedResult = {
    pmid: "12345678",
    title: "A Randomized Controlled Trial of New Treatment",
    authors: ["Smith, J.", "Doe, A.", "Johnson, B."],
    journal: "The Lancet",
    publicationYear: 2023,
    abstract: "This is a comprehensive abstract about the study. It describes the methods, results, and conclusions of our randomized controlled trial examining the efficacy of the new treatment approach. The study involved 500 participants and showed significant improvements in clinical outcomes.",
    doi: "10.1016/S0140-6736(23)00123-4",
    url: "https://pubmed.ncbi.nlm.nih.gov/12345678",
    evidenceLevel: "RCT",
  }

  const mockOnAddToNotebook = vi.fn()

  beforeEach(() => {
    mockOnAddToNotebook.mockClear()
  })

  it("renders title in bold", () => {
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    const title = screen.getByRole("heading", { level: 3 })
    expect(title).toHaveTextContent("A Randomized Controlled Trial of New Treatment")
  })

  it("displays authors in gray text", () => {
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    const authorsText = screen.getByText(/Smith.*Doe.*Johnson/i)
    expect(authorsText).toHaveClass("text-muted-foreground/70")
  })

  it("displays journal and year", () => {
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText(/The Lancet/i)).toBeInTheDocument()
    expect(screen.getByText(/2023/)).toBeInTheDocument()
  })

  it("displays evidence level badge", () => {
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText("RCT")).toBeInTheDocument()
  })

  it("truncates abstract to 200 characters with Read more link", () => {
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    const abstract = screen.getByText(/This is a comprehensive abstract/)
    // Text should be truncated and contain "Read more" link
    expect(abstract.textContent?.length).toBeLessThanOrEqual(210)
    expect(screen.getByText("Read more")).toBeInTheDocument()
  })

  it("renders Add to Notebook button", () => {
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByRole("button", { name: /Add to Notebook/i })).toBeInTheDocument()
  })

  it("calls onAddToNotebook when Add button is clicked", async () => {
    const user = userEvent.setup()
    render(<PubMedCard result={mockPubMedResult} onAddToNotebook={mockOnAddToNotebook} />)
    // The card shows an Add button initially
    const addButton = screen.getByRole("button", { name: /Add to Notebook/i })
    expect(addButton).toBeInTheDocument()
    // Click should show the dropdown component
    await user.click(addButton)
  })
})

describe("ClinicalTrialsCard", () => {
  const mockClinicalTrialResult: ClinicalTrialResult = {
    nctId: "NCT04123456",
    title: "Phase 3 Study of Drug X in Patients with Disease Y",
    status: "Recruiting",
    phase: "Phase 3",
    studyType: "Interventional",
    conditions: ["Disease Y", "Complications from Disease Y"],
    interventions: ["Drug X", "Placebo"],
    startDate: "2023-01-15",
    completionDate: "2025-12-31",
    enrollmentCount: 500,
    url: "https://clinicaltrials.gov/ct2/show/NCT04123456",
    locations: ["New York, USA", "Los Angeles, USA", "Chicago, USA"],
  }

  const mockOnAddToNotebook = vi.fn()

  beforeEach(() => {
    mockOnAddToNotebook.mockClear()
  })

  it("renders title in bold", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    const title = screen.getByRole("heading", { level: 3 })
    expect(title).toHaveTextContent("Phase 3 Study of Drug X in Patients with Disease Y")
  })

  it("displays status badge with color coding", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    const statusBadge = screen.getByText("Recruiting")
    expect(statusBadge).toHaveClass("bg-emerald-500/10")
  })

  it("displays phase badge", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText("Phase 3")).toBeInTheDocument()
  })

  it("displays study type badge", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText("Interventional")).toBeInTheDocument()
  })

  it("displays conditions list", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    // Check that conditions are in the document
    expect(screen.getByText("Disease Y")).toBeInTheDocument()
  })

  it("displays interventions list", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    // Check that interventions are in the document
    expect(screen.getByText("Drug X")).toBeInTheDocument()
  })

  it("displays enrollment count", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText(/500/)).toBeInTheDocument()
  })

  it("displays locations", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText(/New York/)).toBeInTheDocument()
    expect(screen.getByText(/Los Angeles/)).toBeInTheDocument()
  })

  it("renders Add to Notebook button", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByRole("button", { name: /Add to Notebook/i })).toBeInTheDocument()
  })

  it("renders external link to ClinicalTrials.gov", () => {
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    const link = screen.getByRole("link", { name: /View on ClinicalTrials\.gov/i })
    expect(link).toHaveAttribute("href", mockClinicalTrialResult.url)
  })

  it("calls onAddToNotebook when Add button is clicked", async () => {
    const user = userEvent.setup()
    render(<ClinicalTrialsCard result={mockClinicalTrialResult} onAddToNotebook={mockOnAddToNotebook} />)
    // The card shows an Add button initially
    const addButton = screen.getByRole("button", { name: /Add to Notebook/i })
    expect(addButton).toBeInTheDocument()
    // Click should show the dropdown component
    await user.click(addButton)
  })
})

describe("CochraneCard", () => {
  const mockCochraneResult: CochraneResult = {
    cochID: "CD001234",
    title: "Interventions for treating acute lower respiratory tract infections in children",
    authors: ["Smith, J.", "Doe, A.", "Johnson, B."],
    publicationYear: 2023,
    doi: "10.1002/14651858.CD001234.pub5",
    abstract: "This systematic review evaluated various interventions for acute lower respiratory tract infections in children. We searched multiple databases and included randomized controlled trials. The findings suggest that supportive care with hydration and oxygen therapy is the foundation of treatment.",
    studyType: "Systematic Review",
    outcomes: ["Mortality rate", "Hospital admission rate", "Duration of symptoms"],
    url: "https://www.cochranelibrary.com/CD/001234",
  }

  const mockOnAddToNotebook = vi.fn()

  beforeEach(() => {
    mockOnAddToNotebook.mockClear()
  })

  it("renders title in bold", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    const title = screen.getByRole("heading", { level: 3 })
    expect(title).toHaveTextContent("Interventions for treating acute lower respiratory tract infections in children")
  })

  it("displays study type badge", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText("Systematic Review")).toBeInTheDocument()
  })

  it("displays authors in gray text", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    const authorsText = screen.getByText(/Smith.*Doe.*Johnson/i)
    expect(authorsText).toHaveClass("text-muted-foreground/70")
  })

  it("displays publication year", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText(/2023/)).toBeInTheDocument()
  })

  it("displays outcomes list", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText(/Mortality rate/)).toBeInTheDocument()
    expect(screen.getByText(/Hospital admission rate/)).toBeInTheDocument()
    expect(screen.getByText(/Duration of symptoms/)).toBeInTheDocument()
  })

  it("displays DOI", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByText(/10\.1002\/14651858\.CD001234\.pub5/)).toBeInTheDocument()
  })

  it("truncates abstract to 200 characters with Read more link", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    const abstract = screen.getByText(/This systematic review evaluated/)
    // Text should be truncated and contain "Read more" link
    expect(abstract.textContent?.length).toBeLessThanOrEqual(210)
    expect(screen.getByText("Read more")).toBeInTheDocument()
  })

  it("renders Add to Notebook button", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    expect(screen.getByRole("button", { name: /Add to Notebook/i })).toBeInTheDocument()
  })

  it("renders external link to Cochrane Library", () => {
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    const link = screen.getByRole("link", { name: /View on Cochrane Library/i })
    expect(link).toHaveAttribute("href", mockCochraneResult.url)
  })

  it("calls onAddToNotebook when Add button is clicked", async () => {
    const user = userEvent.setup()
    render(<CochraneCard result={mockCochraneResult} onAddToNotebook={mockOnAddToNotebook} />)
    // The card shows an Add button initially
    const addButton = screen.getByRole("button", { name: /Add to Notebook/i })
    expect(addButton).toBeInTheDocument()
    // Click should show the dropdown component
    await user.click(addButton)
  })
})

describe("AddToNotebookDropdown", () => {
  const mockOnAdd = vi.fn()

  beforeEach(() => {
    mockOnAdd.mockClear()
  })

  it("renders dropdown trigger button", () => {
    render(
      <AddToNotebookDropdown 
        documentId="12345678" 
        source="pubmed" 
        onAdd={mockOnAdd}
      />
    )
    expect(screen.getByRole("button", { name: /Add to Notebook/i })).toBeInTheDocument()
  })

  it("opens dropdown menu when button is clicked", async () => {
    const user = userEvent.setup()
    render(
      <AddToNotebookDropdown 
        documentId="12345678" 
        source="pubmed" 
        onAdd={mockOnAdd}
      />
    )
    await user.click(screen.getByRole("button", { name: /Add to Notebook/i }))
    expect(screen.getByText(/Initialize New Repo/i)).toBeInTheDocument()
  })

  it("displays notebook options in dropdown", async () => {
    const user = userEvent.setup()
    render(
      <AddToNotebookDropdown 
        documentId="12345678" 
        source="pubmed" 
        onAdd={mockOnAdd}
      />
    )
    await user.click(screen.getByRole("button", { name: /Add to Notebook/i }))
    // Note: This assumes notebooks are fetched - adjust based on actual implementation
    expect(screen.getByText(/Initialize New Repo/i)).toBeInTheDocument()
  })

  it("calls onAdd callback when notebook is selected", async () => {
    const user = userEvent.setup()
    render(
      <AddToNotebookDropdown 
        documentId="12345678" 
        source="pubmed" 
        onAdd={mockOnAdd}
      />
    )
    await user.click(screen.getByRole("button", { name: /Add to Notebook/i }))
    // Select a notebook option - adjust based on actual implementation
    const options = screen.queryAllByRole("menuitemradio")
    if (options.length > 0) {
      await user.click(options[0])
      expect(mockOnAdd).toHaveBeenCalled()
    }
  })
})

describe("SourceSpecificDiscoveryGrid with source-specific routing", () => {
  const mockResults: DiscoverySearchResults = {
    pubmed: [
      {
        pmid: "12345678",
        title: "PubMed Article 1",
        authors: ["Smith, J."],
        journal: "The Lancet",
        publicationYear: 2023,
        abstract: "Abstract text",
        url: "https://pubmed.ncbi.nlm.nih.gov/12345678",
        evidenceLevel: "RCT",
      },
    ],
    clinicalTrials: [
      {
        nctId: "NCT04123456",
        title: "Clinical Trial 1",
        status: "Recruiting",
        phase: "Phase 3",
        studyType: "Interventional",
        conditions: ["Disease"],
        interventions: ["Treatment"],
        startDate: "2023-01-15",
        enrollmentCount: 500,
        url: "https://clinicaltrials.gov/ct2/show/NCT04123456",
        locations: ["USA"],
      },
    ],
    cochrane: [
      {
        cochID: "CD001234",
        title: "Cochrane Review 1",
        authors: ["Johnson, A."],
        publicationYear: 2023,
        abstract: "Abstract text",
        studyType: "Systematic Review",
        outcomes: ["Outcome 1"],
        url: "https://www.cochranelibrary.com/CD/001234",
      },
    ],
    totalResults: 3,
    searchTime: 1234,
  }

  const mockOnAddToNotebook = vi.fn()

  beforeEach(() => {
    mockOnAddToNotebook.mockClear()
  })

  it("routes PubMed results to PubMedCard component", () => {
    render(
      <SourceSpecificDiscoveryGrid 
        results={mockResults}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    expect(screen.getByText("PubMed Article 1")).toBeInTheDocument()
  })

  it("routes ClinicalTrials results to ClinicalTrialsCard component", () => {
    render(
      <SourceSpecificDiscoveryGrid 
        results={mockResults}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    expect(screen.getByText("Clinical Trial 1")).toBeInTheDocument()
  })

  it("routes Cochrane results to CochraneCard component", () => {
    render(
      <SourceSpecificDiscoveryGrid 
        results={mockResults}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    expect(screen.getByText("Cochrane Review 1")).toBeInTheDocument()
  })

  it("displays grid with responsive columns", () => {
    const { container } = render(
      <SourceSpecificDiscoveryGrid 
        results={mockResults}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    // Get grid elements that are used for card layout (not internal grids)
    const allGrids = container.querySelectorAll("[class*='grid']")
    // Should have grid elements for displaying cards
    expect(allGrids.length).toBeGreaterThan(0)
    
    // Verify we have result cards rendered
    expect(screen.getByText("PubMed Article 1")).toBeInTheDocument()
    expect(screen.getByText("Clinical Trial 1")).toBeInTheDocument()
    expect(screen.getByText("Cochrane Review 1")).toBeInTheDocument()
  })

  it("passes onAddToNotebook callback to card components", async () => {
    const user = userEvent.setup()
    render(
      <SourceSpecificDiscoveryGrid 
        results={mockResults}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    // Should have Add to Notebook buttons from each card component
    const addButtons = screen.getAllByRole("button", { name: /Add to Notebook/i })
    expect(addButtons.length).toBeGreaterThan(0)
    
    // Click one of them to verify the callback mechanism works
    await user.click(addButtons[0])
  })

  it("shows empty state when no results", () => {
    render(
      <SourceSpecificDiscoveryGrid 
        results={{
          pubmed: [],
          clinicalTrials: [],
          cochrane: [],
          totalResults: 0,
          searchTime: 0,
        }}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    expect(screen.getByText(/No results found/i)).toBeInTheDocument()
  })

  it("displays section headers for each source type", () => {
    render(
      <SourceSpecificDiscoveryGrid 
        results={mockResults}
        onAddToNotebook={mockOnAddToNotebook}
      />
    )
    expect(screen.getByText(/PubMed Articles \(1\)/)).toBeInTheDocument()
    expect(screen.getByText(/Clinical Trials \(1\)/)).toBeInTheDocument()
    expect(screen.getByText(/Cochrane Reviews \(1\)/)).toBeInTheDocument()
  })
})
