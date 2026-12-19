import type { ComponentType, ReactNode } from 'react'

export type EmailTemplate = {
  id?: string
  name: string
  subject: string
  type: 'newsletter' | 'promotional' | 'event' | 'follow-up'
  htmlContent: string
  textContent: string
  elements: Array<Record<string, unknown>>
  canvasSettings: Record<string, unknown>
}

export type EditorBridge = {
  id: string
  setId(id: string): void
  metadataSnapshot: string
  starterElements: EmailTemplate['elements']
  host: {
    name: string
    initialName?: string
    initialSubject?: string
    initialType?: string
    defaultMobileFollowsDesktop: boolean
    textSizes: Record<string, number>
    iconOrigin: string
    imageLimits: {maxBytes: number; maxSourceBytes: number; limitLabel: string; sourceLimitLabel: string}
  }
  recoveredDraft?: Partial<EmailTemplate>
  onDraftChange(snapshot: string | null): void
  revealDesign(): void
  close(): void
  uploadImage(file: File): Promise<{url: string; width?: number; height?: number}>
  saveTemplate(method: string, payload: EmailTemplate): Promise<{template: {id: string}}>
  campaignRequest(path: string): Promise<{ok: boolean; json(): Promise<Partial<EmailTemplate>[]>}>
  preparePreview(doc: EmailTemplate): Promise<{html: string; subject: string}>
}

export const EditorProvider: ComponentType<{value: EditorBridge; children: ReactNode}>
export const TemplateEditor: ComponentType
export const EditorMessages: ComponentType
