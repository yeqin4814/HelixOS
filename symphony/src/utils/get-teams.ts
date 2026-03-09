import axios from 'axios';

async function getTeams() {
    const apiKey = process.env.LINEAR_API_KEY;
    if (!apiKey) {
        console.error('LINEAR_API_KEY not set');
        return;
    }

    const query = `{
    teams {
      nodes {
        id
        name
        key
      }
    }
  }`;

    try {
        const response = await axios.post(
            'https://api.linear.app/graphql',
            { query },
            { headers: { Authorization: apiKey } }
        );
        console.log('Available teams:');
        console.log(JSON.stringify(response.data.data.teams.nodes, null, 2));
    } catch (error: any) {
        console.error('Error fetching teams:', error.message);
    }
}

getTeams();
