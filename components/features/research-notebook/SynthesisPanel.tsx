'use client';

import React, { useState } from 'react';
import { synthesizeResults } from '@/lib/actions/research/synthesis-agent';
import { saveSynthesis } from '@/lib/actions/research/synthesis-actions';
import type { DiscoverySearchResults, SynthesisSummary } from '@/types/research';
import { Button } from '@/components/atomic/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/atomic/select';
import { Loader2, Copy, Save, RefreshCw, Check } from 'lucide-react';

interface SynthesisPanelProps {
  results: DiscoverySearchResults;
  notebookId?: string;
  onSynthesisGenerated?: (synthesis: SynthesisSummary) => void;
}

type SynthesisFocus =
  | 'General'
  | 'Effectiveness'
  | 'Safety'
  | 'Implementation'
  | 'Cost'
  | 'Epidemiology';

export function SynthesisPanel({
  results,
  notebookId,
  onSynthesisGenerated,
}: SynthesisPanelProps) {
  const [synthesis, setSynthesis] = useState<SynthesisSummary | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [focus, setFocus] = useState<SynthesisFocus>('General');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleGenerateSynthesis = async () => {
    setIsGenerating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const result = await synthesizeResults(results, focus);
      setSynthesis(result);
      onSynthesisGenerated?.(result);
      setSuccessMessage('Synthesis generated successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to generate synthesis';
      setError(errorMessage);
      console.error('Failed to generate synthesis:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveSynthesis = async () => {
    if (!synthesis || !notebookId) return;

    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const id = await saveSynthesis(synthesis, notebookId);
      setSynthesis({ ...synthesis, id });
      setSuccessMessage('Synthesis saved to notebook');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to save synthesis';
      setError(errorMessage);
      console.error('Failed to save synthesis:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopySynthesis = async () => {
    if (!synthesis) return;

    try {
      const text = formatSynthesisForCopy(synthesis);
      await navigator.clipboard.writeText(text);
      setSuccessMessage('Synthesis copied to clipboard');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Failed to copy synthesis');
    }
  };

  const handleNewSynthesis = () => {
    setSynthesis(null);
    setError(null);
    setFocus('General');
  };

  if (!synthesis) {
    return (
      <div className="flex flex-col h-full gap-4 p-4">
        <h3 className="font-semibold text-sm">Generate Synthesis</h3>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600">
              Synthesis Focus
            </label>
            <Select value={focus} onValueChange={(value) => setFocus(value as SynthesisFocus)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="General">General Overview</SelectItem>
                <SelectItem value="Effectiveness">Effectiveness</SelectItem>
                <SelectItem value="Safety">Safety Profile</SelectItem>
                <SelectItem value="Implementation">Implementation</SelectItem>
                <SelectItem value="Cost">Cost Considerations</SelectItem>
                <SelectItem value="Epidemiology">Epidemiology</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
              {successMessage}
            </div>
          )}

          <Button
            onClick={handleGenerateSynthesis}
            disabled={isGenerating || results.totalResults === 0}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Synthesis'
            )}
          </Button>

          <p className="text-xs text-gray-500">
            Found {results.totalResults} results across all sources
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4 p-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-sm text-gray-900">{synthesis.title}</h3>
        <p className="text-xs text-gray-500 mt-1">
          Focus: {synthesis.focus || 'General'}
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-gray-800">{synthesis.summary}</p>
      </div>

      {synthesis.keyThemes.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-700 mb-2">Key Themes</h4>
          <ul className="space-y-1">
            {synthesis.keyThemes.map((theme, i) => (
              <li key={i} className="text-xs text-gray-700 flex gap-2">
                <span className="text-blue-500 flex-shrink-0">•</span>
                <span>{theme}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {synthesis.evidenceQuality && (
        <div>
          <h4 className="text-xs font-semibold text-gray-700 mb-1">
            Evidence Quality
          </h4>
          <p className="text-xs text-gray-700">
            Overall: <span className="font-medium">{synthesis.evidenceQuality.overall}</span>
          </p>
        </div>
      )}

      {synthesis.recommendations.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-700 mb-2">
            Recommendations
          </h4>
          <ul className="space-y-1">
            {synthesis.recommendations.map((rec, i) => (
              <li key={i} className="text-xs text-gray-700 flex gap-2">
                <span className="text-green-500 flex-shrink-0">→</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="text-xs text-gray-500 pt-2 border-t">
        <p>
          Sources: {synthesis.sourceCounts.pubmed} PubMed,{' '}
          {synthesis.sourceCounts.clinicalTrials} Trials,{' '}
          {synthesis.sourceCounts.cochrane} Cochrane
          {synthesis.sourceCounts.semanticScholar && synthesis.sourceCounts.semanticScholar > 0
            ? `, ${synthesis.sourceCounts.semanticScholar} Semantic Scholar`
            : ''}
        </p>
        {results.duplicatesRemoved && results.duplicatesRemoved > 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            ({results.duplicatesRemoved} duplicate{results.duplicatesRemoved > 1 ? 's' : ''} removed)
          </p>
        )}
        {results.failedSources && results.failedSources.length > 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            ⚠ {results.failedSources.join(', ')} unavailable
          </p>
        )}
      </div>

      {error && (
        <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
          {successMessage}
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopySynthesis}
          className="flex-1"
        >
          <Copy className="h-3 w-3 mr-1" />
          Copy
        </Button>
        {notebookId && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveSynthesis}
            disabled={isSaving || !!synthesis.id}
            className="flex-1"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Saving...
              </>
            ) : synthesis.id ? (
              <>
                <Check className="h-3 w-3 mr-1" />
                Saved
              </>
            ) : (
              <>
                <Save className="h-3 w-3 mr-1" />
                Save
              </>
            )}
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={handleNewSynthesis}
          className="flex-1"
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          New
        </Button>
      </div>
    </div>
  );
}

function formatSynthesisForCopy(synthesis: SynthesisSummary): string {
  const lines = [
    `# ${synthesis.title}`,
    '',
    synthesis.summary,
    '',
    '## Key Themes',
    synthesis.keyThemes.map((t) => `- ${t}`).join('\n'),
    '',
    '## Evidence Quality',
    `Overall: ${synthesis.evidenceQuality.overall}`,
    '',
    '## Recommendations',
    synthesis.recommendations.map((r) => `- ${r}`).join('\n'),
    '',
    '## Knowledge Gaps',
    synthesis.knowledgeGaps.map((g) => `- ${g}`).join('\n'),
    '',
    '## Future Research Directions',
    synthesis.futureResearch.map((f) => `- ${f}`).join('\n'),
    '',
    `Generated: ${new Date(synthesis.generatedAt).toLocaleString()}`,
  ];

  return lines.join('\n');
}
