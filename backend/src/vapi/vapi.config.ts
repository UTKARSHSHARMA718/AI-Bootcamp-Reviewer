export const getVapiConfig = ({
  sessionId,
  prompt,
  userName,
}: {
  sessionId: string;
  prompt: string;
  userName: string;
}) => {
  const voiceProps = {
    neha: {
      provider: '11labs',
      voiceId: '5eTCXMQnNm7Zqq5TNx7h',
      name: 'Neha',
    },
    kabir: {
      provider: '11labs',
      voiceId: '8sWH93U9U0KfEJZdaI8Z',
      name: 'Kabir',
    },
  };

  return {
    server: {
      url: `${process.env.VAPI_WEB_HOOK_URL}/${sessionId}`,
    },
    transcriber: {
      provider: 'assembly-ai',
      language: 'en',
    },
    startSpeakingPlan: {
      smartEndpointingPlan: {
        provider: 'livekit',
        // Sigmoid function: only triggers quickly when VAPI is 70%+ confident
        // the turn is over. At lower confidence it waits up to ~3 seconds.
        // This prevents the bot from cutting in during mid-answer thinking pauses.
        waitFunction: '3000 / (1 + exp(-10 * (x - 0.7)))',
      },
      transcriptionEndpointingPlan: {
        // Wait 0.8s after a sentence looks complete (has punctuation)
        // Catches cases where candidate adds "...and also..." after a pause
        onPunctuationSeconds: 0.8,
        // Wait 2.5s when user trails off without clear punctuation (thinking pauses)
        // This is the key setting for interviews — candidates pause 2-4s mid-thought
        onNoPunctuationSeconds: 2.5,
        // Wait 1s after numbers (version numbers, metrics, etc.)
        onNumberSeconds: 1.0,
      },
      waitSeconds: 3.0, // absolute fallback if both plans fail
    },
    stopSpeakingPlan: {
      // Require at least 2 words to trigger barge-in detection.
      // Filters out single filler words like 'um', 'hmm', 'so' during thinking pauses.
      numWords: 2,
      voiceSeconds: 0.3,
      backoffSeconds: 5.0, // longer backoff = more room for user to continue speaking
    },

    maxDurationSeconds: 5400,
    hooks: [
      {
        on: 'customer.speech.timeout',
        name: 'timeout_1_repeat_previous_question',
        options: { timeoutSeconds: 18, triggerMaxCount: 3 },
        do: [
          {
            type: 'say',
            prompt:
              "From the conversation so far, identify the most recent assistant question and repeat it verbatim. Do not paraphrase. If none exists, say: 'Just checking in — whenever you're ready, please share your answer.'",
          },
        ],
      },
      {
        on: 'customer.speech.timeout',
        name: 'timeout_2_end_call',
        options: { timeoutSeconds: 50, triggerMaxCount: 1 },
        do: [
          {
            type: 'say',
            prompt:
              "I'll end the call now. You can reach the Training Department for any further assistance.",
          },
          {
            type: 'tool',
            tool: { type: 'endCall' },
          },
        ],
      },
    ],
    model: {
      provider: 'openai',
      model: 'gpt-4.1',
      temperature: 0,
      maxTokens: 250,
      messages: [
        {
          role: 'system',
          content: prompt,
        },
      ],
      tools: [
        {
          type: 'endCall',
        },
      ],
    },
    voice: {
      provider: voiceProps.neha.provider,
      voiceId: voiceProps.neha.voiceId,
    },
    firstMessageInterruptionsEnabled: false,
    name: voiceProps.neha.name,
    backgroundSound: 'off',
    firstMessage: `Hi ${
      userName
    }, I'm ${voiceProps.neha.name} from the Training Department at HestaBit. I'll be conducting your review today. Please ensure you speak clearly and avoid any unfair practices during the session, as that may lead to disqualification. Shall we begin?`,
  };
};
