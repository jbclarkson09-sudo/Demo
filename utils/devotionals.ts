export interface DailyMessage {
  id: string;
  type: 'scripture' | 'motivation' | 'wisdom';
  title: string;
  content: string;
  reference?: string;
  author?: string;
}

const DEVOTIONALS: DailyMessage[] = [
  {
    id: '1',
    type: 'scripture',
    title: 'Strength from Above',
    content: 'I can do all things through Christ who strengthens me.',
    reference: 'Philippians 4:13',
  },
  {
    id: '2',
    type: 'scripture',
    title: 'Temple of God',
    content: 'Do you not know that your bodies are temples of the Holy Spirit, who is in you, whom you have received from God? You are not your own.',
    reference: '1 Corinthians 6:19',
  },
  {
    id: '3',
    type: 'motivation',
    title: 'Progress Over Perfection',
    content: 'Every rep, every meal, every choice compounds. You are not competing with anyone but yesterday\'s version of yourself.',
    author: 'Unknown',
  },
  {
    id: '4',
    type: 'scripture',
    title: 'Perseverance',
    content: 'Let us run with perseverance the race marked out for us, fixing our eyes on Jesus, the pioneer and perfecter of faith.',
    reference: 'Hebrews 12:1-2',
  },
  {
    id: '5',
    type: 'wisdom',
    title: 'Discipline is Freedom',
    content: 'Discipline is choosing between what you want now and what you want most. Every workout is a vote for the person you are becoming.',
    author: 'Jocko Willink',
  },
  {
    id: '6',
    type: 'scripture',
    title: 'Renewed Strength',
    content: 'But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.',
    reference: 'Isaiah 40:31',
  },
  {
    id: '7',
    type: 'motivation',
    title: 'Build Your Foundation',
    content: 'Strength doesn\'t come from what you can do. It comes from overcoming the things you once thought you couldn\'t.',
    author: 'Rikki Rogers',
  },
  {
    id: '8',
    type: 'scripture',
    title: 'Honor God',
    content: 'So whether you eat or drink or whatever you do, do it all for the glory of God.',
    reference: '1 Corinthians 10:31',
  },
  {
    id: '9',
    type: 'wisdom',
    title: 'Consistency Wins',
    content: 'Success is the sum of small efforts repeated day in and day out. The body achieves what the mind believes.',
    author: 'Robert Collier',
  },
  {
    id: '10',
    type: 'scripture',
    title: 'Fearless Spirit',
    content: 'For God has not given us a spirit of fear, but of power and of love and of a sound mind.',
    reference: '2 Timothy 1:7',
  },
  {
    id: '11',
    type: 'motivation',
    title: 'Embrace the Process',
    content: 'Fall in love with the process of becoming the strongest version of yourself. Results are just a side effect of consistency.',
    author: 'Unknown',
  },
  {
    id: '12',
    type: 'scripture',
    title: 'Faithful Stewardship',
    content: 'The Lord is my strength and my shield; my heart trusts in him, and he helps me.',
    reference: 'Psalm 28:7',
  },
  {
    id: '13',
    type: 'wisdom',
    title: 'Mental Toughness',
    content: 'The pain you feel today will be the strength you feel tomorrow. Every challenge is a chance to grow.',
    author: 'Unknown',
  },
  {
    id: '14',
    type: 'scripture',
    title: 'Renewed Daily',
    content: 'Therefore we do not lose heart. Though outwardly we are wasting away, yet inwardly we are being renewed day by day.',
    reference: '2 Corinthians 4:16',
  },
  {
    id: '15',
    type: 'motivation',
    title: 'You Are Stronger',
    content: 'You are stronger than you think. You have survived 100% of your worst days. You are doing great.',
    author: 'Unknown',
  },
];

export function getDailyMessage(): DailyMessage {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  const index = dayOfYear % DEVOTIONALS.length;
  return DEVOTIONALS[index];
}

export function getRandomMessage(): DailyMessage {
  const index = Math.floor(Math.random() * DEVOTIONALS.length);
  return DEVOTIONALS[index];
}

export function getAllDevotionals(): DailyMessage[] {
  return DEVOTIONALS;
}
