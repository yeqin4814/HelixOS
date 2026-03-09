import axios from 'axios';
import { Issue } from '../types/issue';
import { BaseTrackerClient } from './base';

export class LinearClient extends BaseTrackerClient {
  private apiKey: string;
  private teamId: string;

  constructor(apiKey: string, teamId: string) {
    super();
    this.apiKey = apiKey;
    this.teamId = teamId;
  }

  async fetchCandidateIssues(): Promise<Issue[]> {
    // This is a simplified GraphQL query for Linear
    // Try filtering by team key, as 'QIN234' looks like a team key
    const query = `
      query Issues($teamId: String!) {
        issues(filter: { team: { key: { eq: $teamId } } }) {
          nodes {
            id
            identifier
            title
            description
            priority
            state { name }
            labels { nodes { name } }
            createdAt
            updatedAt
          }
        }
      }
    `;

    try {
      const response = await axios.post(
        'https://api.linear.app/graphql',
        { query, variables: { teamId: this.teamId } },
        { headers: { Authorization: this.apiKey, 'Content-Type': 'application/json' } }
      );
      if (response.data.errors) {
        console.error('Linear GraphQL Errors:', JSON.stringify(response.data.errors, null, 2));
        return [];
      }
      const rawIssues = response.data.data.issues.nodes;
      return rawIssues.map((raw: any) => this.normalizeIssue(raw));
    } catch (error: any) {
      if (error.response) {
        console.error('Linear API Error (400):', JSON.stringify(error.response.data, null, 2));
      } else {
        console.error('Error fetching Linear issues:', error.message);
      }
      return [];
    }
  }

  async fetchIssueStatesByIds(ids: string[]): Promise<Issue[]> {
    const query = `
      query Issues($ids: [ID!]) {
        issues(filter: { id: { in: $ids } }) {
          nodes {
            id
            identifier
            state { name }
          }
        }
      }
    `;

    try {
      const response = await axios.post(
        'https://api.linear.app/graphql',
        { query, variables: { ids } },
        { headers: { Authorization: this.apiKey } }
      );
      const rawIssues = response.data.data.issues.nodes;
      return rawIssues.map((raw: any) => this.normalizeIssue(raw));
    } catch (error) {
      console.error('Error fetching Linear issue states:', error);
      return [];
    }
  }
}
