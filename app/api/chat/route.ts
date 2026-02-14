import { NextRequest, NextResponse } from 'next/server'

const PROVIDERS = {
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    getHeaders: () => ({
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000',
    }),
    defaultModel: 'anthropic/claude-3-haiku',
  },
  ollama: {
    baseUrl: process.env.OLLAMA_URL || 'http://62.72.3.118:11434',
    getHeaders: () => ({
      'Content-Type': 'application/json',
    }),
    defaultModel: 'llama3',
  },
  google: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    getHeaders: () => ({
      'Content-Type': 'application/json',
    }),
    defaultModel: 'gemini-1.5-flash',
  },
}

type ProviderKey = keyof typeof PROVIDERS

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

interface ChatRequest {
  messages: ChatMessage[]
  model?: string
  provider?: ProviderKey
  temperature?: number
  maxTokens?: number
}

async function chatWithOpenRouter(
  messages: ChatMessage[],
  model: string,
  temperature: number,
  maxTokens: number
) {
  const provider = PROVIDERS.openrouter
  
  const response = await fetch(`${provider.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: provider.getHeaders(),
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter error: ${error}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

async function chatWithOllama(
  messages: ChatMessage[],
  model: string,
  temperature: number,
) {
  const provider = PROVIDERS.ollama
  
  const response = await fetch(`${provider.baseUrl}/api/chat`, {
    method: 'POST',
    headers: provider.getHeaders(),
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      options: {
        temperature,
      },
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Ollama error: ${error}`)
  }

  const data = await response.json()
  return data.message.content
}

async function chatWithGoogle(
  messages: ChatMessage[],
  model: string,
  temperature: number,
  maxTokens: number
) {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) throw new Error('Google API key not configured')

  // Convert messages to Google format
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))

  const systemInstruction = messages.find(m => m.role === 'system')?.content

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      }),
    }
  )

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Google error: ${error}`)
  }

  const data = await response.json()
  return data.candidates[0].content.parts[0].text
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json()
    const {
      messages,
      provider = (process.env.DEFAULT_PROVIDER as ProviderKey) || 'ollama',
      model,
      temperature = 0.7,
      maxTokens = 2048,
    } = body

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'Messages required' }, { status: 400 })
    }

    let content: string

    switch (provider) {
      case 'openrouter':
        content = await chatWithOpenRouter(
          messages,
          model || PROVIDERS.openrouter.defaultModel,
          temperature,
          maxTokens
        )
        break
        
      case 'ollama':
        content = await chatWithOllama(
          messages,
          model || PROVIDERS.ollama.defaultModel,
          temperature
        )
        break
        
      case 'google':
        content = await chatWithGoogle(
          messages,
          model || PROVIDERS.google.defaultModel,
          temperature,
          maxTokens
        )
        break
        
      default:
        return NextResponse.json({ error: 'Invalid provider' }, { status: 400 })
    }

    return NextResponse.json({
      content,
      provider,
      model: model || PROVIDERS[provider].defaultModel,
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Chat failed' },
      { status: 500 }
    )
  }
}
