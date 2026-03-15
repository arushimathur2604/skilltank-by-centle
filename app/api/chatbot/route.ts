import { NextResponse } from 'next/server';

const responses: Record<string, string> = {
  // Greetings
  'hi': "Hello! I'm your Skilltank assistant. How can I help you with your onboarding today?",
  'hello': "Hi there! I'm here to help you navigate your onboarding journey. What's on your mind?",
  'hey': "Hey! Ready to make some progress on your onboarding? Ask me anything!",
  
  // Project Scope
  'skilltank': "Skilltank is your dedicated onboarding platform, designed to help you transition smoothly into your new role with day-by-day tasks and resources.",
  'project': "This project is the Skilltank Onboarding Platform. It features a personalized journey, task tracking, progress monitoring, and a supportive community through comments.",
  'what is this': "This is Skilltank, an interactive onboarding dashboard where you can find all your first-week tasks, tracks your progress, and connect with your team.",

  // Features
  'dashboard': "Your dashboard shows your current progress, daily tasks, and keeps you updated with important announcements.",
  'progress': "You can track your progress using the progress bar in the left sidebar. It shows how many of your total tasks you've completed!",
  'streak': "Streaks represent your consecutive days of active onboarding. Keep completing tasks daily to grow your streak!",
  'leaderboard': "The leaderboard shows the top performers in the onboarding journey. Check it out in the header to see where you stand!",
  'badge': "You earn badges as you reach milestones in your onboarding. They'll be displayed on your profile soon!",
  
  // Tasks (Original)
  'onboarding': "Your onboarding is structured day-by-day. Complete all tasks assigned for the current day to move forward. You can see your progress on the left sidebar.",
  'task': "Tasks are located in the main dashboard area. You can filter them by day or status using the tabs above the task list.",
  'complete': "Click the 'Mark Complete' button on each task card. Once completed, the task will show a checkmark and contribute to your progress.",
  
  // Contact & Help (Original)
  'hr': "You can reach HR at hr-support@skilltank.com or call +1 (555) 123-4567 for any assistance.",
  'support': "You can reach HR at hr-support@skilltank.com or call +1 (555) 123-4567 for any assistance.",
  'help': "You can find more details in the Help section by clicking the 'Help' button in the dashboard header.",
};

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    const lowerMessage = message.toLowerCase();

    // Find the best match by checking which key has the most matches or is the most specific
    let bestMatch = null;
    let maxKeywordLength = 0;

    for (const keyword of Object.keys(responses)) {
      if (lowerMessage.includes(keyword)) {
        // We prefer longer (more specific) keyword matches
        if (keyword.length > maxKeywordLength) {
          maxKeywordLength = keyword.length;
          bestMatch = responses[keyword];
        }
      }
    }

    const botResponse = bestMatch || "I'm not sure about that yet. Please check the Help section or contact HR.";

    return NextResponse.json({ response: botResponse });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process message' }, { status: 500 });
  }
}
