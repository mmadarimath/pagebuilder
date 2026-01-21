import PropTypes from 'prop-types'
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { RotateCcw, Undo2, Redo2, Keyboard, Sparkles, ChevronLeft, ChevronRight, Save, Cloud, CloudOff, Plus, Trash2, GripVertical, Link, Globe, Settings, Eye, EyeOff, Twitter, Linkedin, Facebook, Instagram, Info, Megaphone, Timer, Quote, Share2, Mail, ExternalLink, Search, Zap, Shield, Smartphone, Star, Users, CheckCircle2, AlertCircle } from 'lucide-react'
import './App.css'

// Components
import { Button, Card, Input, Label, Select, Checkbox, Accordion, Badge, Progress, Tooltip, Tabs } from './components/ui.jsx'
import ColorPicker from './components/ColorPicker.jsx'
import FormBuilder from './components/FormBuilder.jsx'
import ImageUploader from './components/ImageUploader.jsx'
import SectionStepper from './components/SectionStepper.jsx'
import HtmlExporter from './components/HtmlExporter.jsx'
import LandingPageRenderer from './components/LandingPageRenderer.jsx'
import NewsletterRenderer from './components/NewsletterRenderer.jsx'
import PreviewControls, { getPreviewWidth } from './components/PreviewControls.jsx'
import ToastContainer from './components/Toast.jsx'

// Utils
import { handlePaste } from './utils/paste.jsx'
import { clearState, loadState, saveState } from './utils/storage.jsx'
import { useUndo, useKeyboardShortcuts, useToast, useAutoSave } from './utils/hooks.jsx'
import { landingTemplates, newsletterTemplates, applyTemplate } from './utils/templates.jsx'

const createDefaultState = () => ({
  layout: {
    fluid: false,
    maxWidth: 1200,
    sectionOrder: ['navbar', 'hero', 'content', 'form', 'footer'],
    hiddenSections: [],
  },
  seo: {
    title: '',
    description: '',
    keywords: '',
    ogImage: '',
    favicon: '',
  },
  analytics: {
    googleAnalyticsId: '',
    facebookPixelId: '',
    customHeadCode: '',
  },
  accessibility: {
    highContrast: false,
    reducedMotion: false,
    fontScale: 100,
  },
  navbar: {
    logo: '',
    secondaryLogo: '',
    bgColor: '#ffffff',
    align: 'start',
    link: '',
    sticky: false,
    showAnnouncement: false,
    announcementText: '',
    announcementBgColor: '#3b82f6',
    announcementTextColor: '#ffffff',
    navLinks: [],
  },
  hero: {
    type: 'color',
    bgColor: '#ffffff',
    bgGradient: { enabled: false, from: '#667eea', to: '#764ba2', direction: 'to-r' },
    bgImage: '',
    bgOverlay: { enabled: false, color: '#000000', opacity: 40 },
    bgVideo: '',
    title: 'Build fast. Launch faster.',
    subtitle: '',
    showSubtitle: false,
    titleColor: '#000000',
    titleAlign: 'start',
    subtitleAlign: 'start',
    titleSize: 'xl',
    paddingY: 72,
    showButton: false,
    showTrustBadge: false,
    trustBadgeText: '✓ Trusted by 10,000+ companies',
    trustBadgeLogos: [],
  },
  heroButton: { text: 'Download now', bgColor: '#000000', textColor: '#ffffff', width: 'md', align: 'start', link: '#', style: 'solid' },
  content: {
    thumbnail: '',
    thumbPosition: 'above',
    abstract: '<p>Describe your offer and value.</p>',
    align: 'start',
    paddingY: 48,
    showFeatures: false,
    features: [
      { id: '1', icon: '🚀', title: 'Fast Performance', description: 'Lightning-fast load times' },
      { id: '2', icon: '🔒', title: 'Secure', description: 'Enterprise-grade security' },
      { id: '3', icon: '📱', title: 'Mobile Ready', description: 'Works on all devices' },
    ],
    featuresColumns: 3,
    showTestimonials: false,
    testimonials: [
      { id: '1', quote: 'This product changed everything for us.', author: 'Jane Doe', role: 'CEO at Company', avatar: '' },
    ],
    showSocialProof: false,
    socialProofText: 'Join 50,000+ happy customers',
    socialProofLogos: [],
  },
  form: {
    title: 'Join the waitlist',
    titleAlign: 'start',
    panelBgType: 'color',
    panelBgColor: '#ffffff',
    panelBgImage: '',
    panelTextColor: '#000000',
    panelPadding: 24,
    panelMargin: 0,
    stackInputs: true,
    customQuestions: [],
    fields: [
      { id: 'firstName', name: 'firstname', type: 'text', label: 'First Name', showLabel: false, placeholder: 'First Name', required: false },
      { id: 'lastName', name: 'lastname', type: 'text', label: 'Last Name', showLabel: false, placeholder: 'Last Name', required: false },
      { id: 'email', name: 'email', type: 'email', label: 'Email', showLabel: false, placeholder: 'Email', required: false },
      { id: 'company', name: 'companyname', type: 'text', label: 'Company Name', showLabel: false, placeholder: 'Company Name', required: false },
      { id: 'jobTitle', name: 'jobtitle', type: 'text', label: 'Job Title', showLabel: false, placeholder: 'Job Title', required: false },
      { id: 'phone', name: 'phonenumber', type: 'tel', label: 'Phone Number', showLabel: false, placeholder: 'Phone Number', required: false },
      { id: 'optin', name: 'optin', type: 'optIn', label: 'I agree to receive updates and accept the Privacy Policy and Terms of Service', showLabel: true, required: false },
    ],
    button: { text: 'Submit', name: 'submit', value: 'Download Now', bgColor: '#000000', textColor: '#ffffff', width: 'md', align: 'start' },
    successMessage: 'Thank you! Your submission has been received.',
    redirectUrl: '',
    webhookUrl: '',
    showPrivacyNotice: true,
    privacyNoticeText: 'We respect your privacy. Unsubscribe at any time.',
  },
  footer: {
    bgColor: '#000000',
    textColor: '#ffffff',
    text: 'Add your footer/branding.',
    brandName: 'Brand Name',
    brandUrl: 'https://example.com',
    showCopyright: true,
    serviceProvider: 'Provider Name',
    serviceProviderUrl: 'https://provider.com',
    align: 'center',
    paddingY: 32,
    columns: 1,
    showSocialLinks: false,
    socialLinks: [
      { id: '1', platform: 'twitter', url: '' },
      { id: '2', platform: 'linkedin', url: '' },
      { id: '3', platform: 'facebook', url: '' },
    ],
    legalLinks: [
      { id: '1', text: 'Privacy Policy', url: '#privacy' },
      { id: '2', text: 'Terms of Service', url: '#terms' },
    ],
  },
  newsletter: {
    preheader: 'Preview text that appears in email clients...',
    showViewOnline: true,
    viewOnlineText: 'View in browser',
    navbar: { logo: '', secondaryLogo: '', bgColor: '#000000', align: 'start' },
    hero: {
      type: 'color',
      bgColor: '#000000',
      bgGradient: { enabled: false, from: '#667eea', to: '#764ba2', direction: 'to-r' },
      bgImage: '',
      title: 'Newsletter Title',
      titleColor: '#ffffff',
      subtitle: '',
      showSubtitle: false,
      showButton: false,
      showImage: false,
      heroImage: '',
      titleAlign: 'center',
      subtitleAlign: 'center',
      buttonAlign: 'center',
      paddingY: 48,
      showCountdown: false,
      countdownDate: '',
      countdownLabel: 'Offer ends in:',
    },
    heroButton: { text: 'Learn More', bgColor: '#ffffff', textColor: '#000000', width: 'md' },
    thumbnail: { image: '', mode: 'full' },
    abstract: '<p>Welcome to the newsletter. Drop your intro and key points.</p>',
    abstractAlign: 'start',
    abstractPaddingY: 24,
    showPullQuote: false,
    pullQuote: { text: 'A powerful quote that stands out.', author: '' },
    contentBlocks: [],
    button: { text: 'Call to Action', bgColor: '#000000', textColor: '#ffffff', width: 'md', link: '#' },
    showSocialShare: false,
    socialShareText: 'Share this newsletter:',
    divider: { color: '#e5e5e5', thickness: 1 },
    footer: {
      bgColor: '#000000',
      textColor: '#ffffff',
      text: 'Company Name\n123 Street Address, City, State 12345\n\nYou received this email because you subscribed to our newsletter.\nUnsubscribe | Privacy Policy | Contact Us',
      align: 'center',
      paddingY: 20,
      showSocialIcons: false,
      socialIcons: [
        { id: '1', platform: 'twitter', url: '' },
        { id: '2', platform: 'linkedin', url: '' },
        { id: '3', platform: 'instagram', url: '' },
      ],
      companyAddress: '',
      unsubscribeUrl: '#unsubscribe',
      showComplianceText: true,
    },
  },
})

const landingSteps = [
  { id: 1, label: 'Layout' },
  { id: 2, label: 'Navbar' },
  { id: 3, label: 'Hero' },
  { id: 4, label: 'Content' },
  { id: 5, label: 'Form' },
  { id: 6, label: 'Footer' },
]

const newsletterSteps = [
  { id: 1, label: 'Navbar' },
  { id: 2, label: 'Hero' },
  { id: 3, label: 'Thumbnail' },
  { id: 4, label: 'Abstract' },
  { id: 5, label: 'Button' },
  { id: 6, label: 'Divider' },
  { id: 7, label: 'Footer' },
]

const mergeDeep = (target, source) => {
  const output = { ...target }
  if (!source) return output
  Object.keys(source).forEach((key) => {
    const sourceValue = source[key]
    const targetValue = target[key]
    if (Array.isArray(sourceValue)) {
      output[key] = sourceValue
    } else if (sourceValue && typeof sourceValue === 'object') {
      output[key] = mergeDeep(targetValue || {}, sourceValue)
    } else {
      output[key] = sourceValue
    }
  })
  return output
}

const buildInitialState = () => mergeDeep(createDefaultState(), loadState())

// Builder Toggle Component
const BuilderToggle = ({ builder, onChange }) => (
  <div className="inline-flex rounded-md border border-input bg-background p-0.5 sm:p-1">
    <button
      type="button"
      onClick={() => onChange('landing')}
      className={`px-2 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium rounded transition-colors ${builder === 'landing' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
    >
      <span className="hidden sm:inline">Landing Page</span>
      <span className="sm:hidden">Landing</span>
    </button>
    <button
      type="button"
      onClick={() => onChange('newsletter')}
      className={`px-2 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium rounded transition-colors ${builder === 'newsletter' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
    >
      <span className="hidden sm:inline">Newsletter</span>
      <span className="sm:hidden">News</span>
    </button>
  </div>
)

BuilderToggle.propTypes = {
  builder: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
}

// Custom Questions Editor Component
const CustomQuestionsEditor = ({ questions, onChange }) => {
  const handleAdd = () => {
    onChange([
      ...questions,
      { id: crypto.randomUUID(), label: 'Custom question', type: 'select', optionsText: 'Option 1\nOption 2' },
    ])
  }

  const handleUpdate = (id, patch) => {
    onChange(questions.map((q) => (q.id === id ? { ...q, ...patch } : q)))
  }

  const handleRemove = (id) => {
    onChange(questions.filter((q) => q.id !== id))
  }

  return (
    <div className="space-y-3">
      {questions.map((q, idx) => (
        <div key={q.id} className="rounded-md border bg-secondary/30 p-3 sm:p-4">
          <div className="flex justify-between items-center mb-2 sm:mb-3">
            <span className="font-medium text-sm">Question {idx + 1}</span>
            <Button variant="destructive" size="sm" onClick={() => handleRemove(q.id)} className="h-8 px-2">
              ×
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <div>
              <Label className="text-xs sm:text-sm">Label</Label>
              <Input value={q.label} onChange={(e) => handleUpdate(q.id, { label: e.target.value })} className="mt-1 h-9 text-sm" />
            </div>
            <div>
              <Label className="text-xs sm:text-sm">Field type</Label>
              <Select value={q.type} onChange={(e) => handleUpdate(q.id, { type: e.target.value })} className="mt-1 h-9 text-sm">
                <option value="select">Dropdown</option>
                <option value="country">Country select</option>
                <option value="checkboxGroup">Multiple checkboxes</option>
              </Select>
            </div>
          </div>
          <div className="mt-2 sm:mt-3">
            <Label className="text-xs sm:text-sm">Options (one per line)</Label>
            <textarea
              className="mt-1 flex min-h-[60px] sm:min-h-[80px] w-full rounded-md border border-input bg-background px-2 sm:px-3 py-2 text-xs sm:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder={q.type === 'country' ? 'Leave blank for default' : 'Option 1\nOption 2'}
              value={q.optionsText || ''}
              onChange={(e) => handleUpdate(q.id, { optionsText: e.target.value })}
            />
          </div>
        </div>
      ))}
      <Button onClick={handleAdd} className="w-full h-9 text-sm">
        + Add custom question
      </Button>
    </div>
  )
}

CustomQuestionsEditor.propTypes = {
  questions: PropTypes.arrayOf(PropTypes.object).isRequired,
  onChange: PropTypes.func.isRequired,
}

// Opt-In Editor Component
const OptInEditor = ({ form, onChange }) => {
  const optInIndex = form.fields.findIndex((f) => f.type === 'optIn')
  const optInField = optInIndex >= 0 ? form.fields[optInIndex] : null
  const includeOptIn = optInIndex >= 0

  const toggleOptIn = (checked) => {
    if (checked && !optInField) {
      onChange([...form.fields, { id: crypto.randomUUID(), type: 'optIn', label: 'I agree to receive updates', name: 'optin', showLabel: true, required: false }])
    }
    if (!checked && optInField) {
      onChange(form.fields.filter((f) => f.type !== 'optIn'))
    }
  }

  const updateLabel = (label) => {
    if (!optInField) return
    onChange(form.fields.map((f) => (f.type === 'optIn' ? { ...f, label } : f)))
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      <div className="flex items-center gap-2">
        <Checkbox id="includeOptIn" checked={includeOptIn} onChange={(e) => toggleOptIn(e.target.checked)} />
        <Label htmlFor="includeOptIn" className="text-xs sm:text-sm">Include privacy/opt-in checkbox</Label>
      </div>
      {includeOptIn && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          <div className="sm:col-span-1">
            <Label className="text-xs sm:text-sm">Opt-in label</Label>
            <textarea
              value={optInField?.label || ''}
              onChange={(e) => updateLabel(e.target.value)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[80px] resize-y"
              rows={3}
            />
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Auto-links privacy policy and terms</p>
          </div>
          <div>
            <Label className="text-xs sm:text-sm">Required</Label>
            <Select
              value={optInField?.required ? 'yes' : 'no'}
              onChange={(e) => {
                const required = e.target.value === 'yes'
                onChange(form.fields.map((f) => (f.type === 'optIn' ? { ...f, required } : f)))
              }}
              className="mt-1 h-9 text-sm"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </Select>
          </div>
        </div>
      )}
    </div>
  )
}

OptInEditor.propTypes = {
  form: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
}

// Content Editor Component
const ContentEditor = ({ content, abstractRef, onUpdate, onPaste }) => (
  <Card className="p-3 sm:p-5">
    <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Content Section</h5>
    <div className="space-y-3">
      <Accordion title="Main content" defaultOpen={true}>
        <div className="space-y-3">
          <ImageUploader label="Thumbnail / Hero image" value={content.thumbnail} onChange={(val) => onUpdate(['content', 'thumbnail'], val)} />
          <div>
            <Label className="text-xs sm:text-sm">Thumbnail position</Label>
            <div className="flex flex-wrap gap-3 sm:gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={content.thumbPosition === 'above'} onChange={() => onUpdate(['content', 'thumbPosition'], 'above')} className="h-4 w-4" />
                <span className="text-xs sm:text-sm">Above abstract</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={content.thumbPosition === 'below'} onChange={() => onUpdate(['content', 'thumbPosition'], 'below')} className="h-4 w-4" />
                <span className="text-xs sm:text-sm">Below abstract</span>
              </label>
            </div>
          </div>
          <div>
            <Label className="text-xs sm:text-sm">Abstract (paste rich text)</Label>
            <div
              className="mt-1 min-h-[100px] sm:min-h-[120px] w-full rounded-md border border-input bg-background px-2 sm:px-3 py-2 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-text"
              contentEditable
              ref={abstractRef}
              suppressContentEditableWarning
              onInput={(e) => onUpdate(['content', 'abstract'], e.currentTarget.innerHTML)}
              onPaste={onPaste}
              dangerouslySetInnerHTML={{ __html: content.abstract }}
            />
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Supports headings, paragraphs, lists, bold/italic</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <div>
              <Label className="text-xs sm:text-sm">Section alignment</Label>
              <Select value={content.align} onChange={(e) => onUpdate(['content', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                <option value="start">Left</option>
                <option value="center">Center</option>
                <option value="end">Right</option>
              </Select>
            </div>
            <div>
              <Label className="text-xs sm:text-sm">Vertical padding (px)</Label>
              <Input type="number" min={16} max={160} value={content.paddingY} onChange={(e) => onUpdate(['content', 'paddingY'], Number(e.target.value) || 32)} className="mt-1 h-9 text-sm" />
            </div>
          </div>
        </div>
      </Accordion>

      <Accordion title="Feature blocks" badge={`${(content.features || []).length}`}>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox id="showFeatures" checked={content.showFeatures || false} onChange={(e) => onUpdate(['content', 'showFeatures'], e.target.checked)} />
            <Label htmlFor="showFeatures" className="text-xs sm:text-sm">Show features section</Label>
          </div>
          {content.showFeatures && (
            <>
              <div>
                <Label className="text-xs sm:text-sm">Columns</Label>
                <Select value={content.featuresColumns || 3} onChange={(e) => onUpdate(['content', 'featuresColumns'], Number(e.target.value))} className="mt-1 h-9 text-sm">
                  <option value={2}>2 columns</option>
                  <option value={3}>3 columns</option>
                  <option value={4}>4 columns</option>
                </Select>
              </div>
              {(content.features || []).map((feature, idx) => (
                <div key={feature.id} className="p-3 bg-secondary/30 rounded-md space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Feature {idx + 1}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                      onUpdate(['content', 'features'], (content.features || []).filter((_, i) => i !== idx))
                    }}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <Input value={feature.icon} onChange={(e) => {
                      const updated = [...(content.features || [])]
                      updated[idx] = { ...updated[idx], icon: e.target.value }
                      onUpdate(['content', 'features'], updated)
                    }} placeholder="🚀" className="h-8 text-center" />
                    <Input value={feature.title} onChange={(e) => {
                      const updated = [...(content.features || [])]
                      updated[idx] = { ...updated[idx], title: e.target.value }
                      onUpdate(['content', 'features'], updated)
                    }} placeholder="Title" className="h-8 col-span-3" />
                  </div>
                  <Input value={feature.description} onChange={(e) => {
                    const updated = [...(content.features || [])]
                    updated[idx] = { ...updated[idx], description: e.target.value }
                    onUpdate(['content', 'features'], updated)
                  }} placeholder="Short description" className="h-8 text-sm" />
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => {
                onUpdate(['content', 'features'], [...(content.features || []), { id: crypto.randomUUID(), icon: '✨', title: 'Feature', description: 'Description' }])
              }}>
                <Plus className="h-4 w-4 mr-1" /> Add feature
              </Button>
            </>
          )}
        </div>
      </Accordion>

      <Accordion title="Testimonials" badge={<Star className="h-3 w-3" />}>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox id="showTestimonials" checked={content.showTestimonials || false} onChange={(e) => onUpdate(['content', 'showTestimonials'], e.target.checked)} />
            <Label htmlFor="showTestimonials" className="text-xs sm:text-sm">Show testimonials</Label>
          </div>
          {content.showTestimonials && (
            <>
              {(content.testimonials || []).map((testimonial, idx) => (
                <div key={testimonial.id} className="p-3 bg-secondary/30 rounded-md space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Testimonial {idx + 1}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                      onUpdate(['content', 'testimonials'], (content.testimonials || []).filter((_, i) => i !== idx))
                    }}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                  <textarea value={testimonial.quote} onChange={(e) => {
                    const updated = [...(content.testimonials || [])]
                    updated[idx] = { ...updated[idx], quote: e.target.value }
                    onUpdate(['content', 'testimonials'], updated)
                  }} placeholder="What the customer said..." className="w-full h-16 rounded-md border border-input bg-background px-2 py-2 text-sm" />
                  <div className="grid grid-cols-2 gap-2">
                    <Input value={testimonial.author} onChange={(e) => {
                      const updated = [...(content.testimonials || [])]
                      updated[idx] = { ...updated[idx], author: e.target.value }
                      onUpdate(['content', 'testimonials'], updated)
                    }} placeholder="Name" className="h-8" />
                    <Input value={testimonial.role} onChange={(e) => {
                      const updated = [...(content.testimonials || [])]
                      updated[idx] = { ...updated[idx], role: e.target.value }
                      onUpdate(['content', 'testimonials'], updated)
                    }} placeholder="Role @ Company" className="h-8" />
                  </div>
                  <ImageUploader label="Avatar (optional)" value={testimonial.avatar || ''} onChange={(val) => {
                    const updated = [...(content.testimonials || [])]
                    updated[idx] = { ...updated[idx], avatar: val }
                    onUpdate(['content', 'testimonials'], updated)
                  }} />
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => {
                onUpdate(['content', 'testimonials'], [...(content.testimonials || []), { id: crypto.randomUUID(), quote: '', author: '', role: '', avatar: '' }])
              }}>
                <Plus className="h-4 w-4 mr-1" /> Add testimonial
              </Button>
            </>
          )}
        </div>
      </Accordion>

      <Accordion title="Social proof" badge={<Users className="h-3 w-3" />}>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox id="showSocialProof" checked={content.showSocialProof || false} onChange={(e) => onUpdate(['content', 'showSocialProof'], e.target.checked)} />
            <Label htmlFor="showSocialProof" className="text-xs sm:text-sm">Show social proof bar</Label>
          </div>
          {content.showSocialProof && (
            <>
              <div>
                <Label className="text-xs sm:text-sm">Social proof text</Label>
                <Input value={content.socialProofText || ''} onChange={(e) => onUpdate(['content', 'socialProofText'], e.target.value)} placeholder="Join 50,000+ happy customers" className="mt-1 h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs sm:text-sm">Company logos (comma-separated URLs)</Label>
                <Input value={(content.socialProofLogos || []).join(', ')} onChange={(e) => onUpdate(['content', 'socialProofLogos'], e.target.value.split(',').map(s => s.trim()).filter(Boolean))} placeholder="https://logo1.png, https://logo2.png" className="mt-1 h-9 text-sm" />
              </div>
            </>
          )}
        </div>
      </Accordion>
    </div>
  </Card>
)

ContentEditor.propTypes = {
  content: PropTypes.object.isRequired,
  abstractRef: PropTypes.object.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onPaste: PropTypes.func.isRequired,
}

// Form Editor Component
const FormEditor = ({ form, onUpdate }) => (
  <Card className="p-3 sm:p-5">
    <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Form</h5>
    <div className="space-y-2 sm:space-y-3">
      <Accordion title="Form styling" defaultOpen={true}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          <div>
            <Label className="text-xs sm:text-sm">Form title</Label>
            <Input value={form.title} onChange={(e) => onUpdate(['form', 'title'], e.target.value)} className="mt-1 h-9 text-sm" />
          </div>
          <div>
            <Label className="text-xs sm:text-sm">Title alignment</Label>
            <Select value={form.titleAlign} onChange={(e) => onUpdate(['form', 'titleAlign'], e.target.value)} className="mt-1 h-9 text-sm">
              <option value="start">Left</option>
              <option value="center">Center</option>
              <option value="end">Right</option>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mt-2 sm:mt-3">
          <div>
            <Label className="text-xs sm:text-sm">Background type</Label>
            <Select value={form.panelBgType} onChange={(e) => onUpdate(['form', 'panelBgType'], e.target.value)} className="mt-1 h-9 text-sm">
              <option value="color">Color</option>
              <option value="image">Image</option>
            </Select>
          </div>
          {form.panelBgType === 'color' ? (
            <div><ColorPicker label="Container color" value={form.panelBgColor} onChange={(val) => onUpdate(['form', 'panelBgColor'], val)} /></div>
          ) : (
            <div><ImageUploader label="Background image" value={form.panelBgImage} onChange={(val) => onUpdate(['form', 'panelBgImage'], val)} /></div>
          )}
          <div><ColorPicker label="Text color" value={form.panelTextColor || ''} onChange={(val) => onUpdate(['form', 'panelTextColor'], val)} /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mt-2 sm:mt-3">
          <div>
            <Label className="text-xs sm:text-sm">Form padding (px)</Label>
            <Input type="number" min={12} max={120} value={form.panelPadding} onChange={(e) => onUpdate(['form', 'panelPadding'], Number(e.target.value) || 24)} className="mt-1 h-9 text-sm" />
          </div>
          <div>
            <Label className="text-xs sm:text-sm">Vertical margin (px)</Label>
            <Input type="number" min={-120} max={160} value={form.panelMargin} onChange={(e) => onUpdate(['form', 'panelMargin'], Number(e.target.value) || 0)} className="mt-1 h-9 text-sm" />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-3">
          <Checkbox id="stackInputs" checked={form.stackInputs !== false} onChange={(e) => onUpdate(['form', 'stackInputs'], e.target.checked)} />
          <Label htmlFor="stackInputs" className="text-xs sm:text-sm">Stack input fields side-by-side</Label>
        </div>
      </Accordion>

      <Accordion title="Form fields" badge={`${form.fields.length}`}>
        <p className="text-[10px] sm:text-xs text-muted-foreground mb-2 sm:mb-3">Add, remove, or edit fields.</p>
        <FormBuilder fields={form.fields} onChange={(fields) => onUpdate(['form', 'fields'], fields)} />
      </Accordion>

      <Accordion title="Custom questions">
        <CustomQuestionsEditor questions={form.customQuestions || []} onChange={(qs) => onUpdate(['form', 'customQuestions'], qs)} />
      </Accordion>

      <Accordion title="Privacy and opt-in">
        <OptInEditor form={form} onChange={(fields) => onUpdate(['form', 'fields'], fields)} />
      </Accordion>

      <Accordion title="Form button">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          <div>
            <Label className="text-xs sm:text-sm">Button text</Label>
            <Input value={form.button.text} onChange={(e) => onUpdate(['form', 'button', 'text'], e.target.value)} className="mt-1 h-9 text-sm" />
          </div>
          <div>
            <Label className="text-xs sm:text-sm">Button width</Label>
            <Select value={form.button.width} onChange={(e) => onUpdate(['form', 'button', 'width'], e.target.value)} className="mt-1 h-9 text-sm">
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mt-2 sm:mt-3">
          <ColorPicker label="Button background" value={form.button.bgColor} onChange={(val) => onUpdate(['form', 'button', 'bgColor'], val)} />
          <ColorPicker label="Button text color" value={form.button.textColor} onChange={(val) => onUpdate(['form', 'button', 'textColor'], val)} />
        </div>
        <div className="mt-2 sm:mt-3">
          <Label className="text-xs sm:text-sm">Button alignment</Label>
          <Select value={form.button.align} onChange={(e) => onUpdate(['form', 'button', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
            <option value="start">Left</option>
            <option value="center">Center</option>
            <option value="end">Right</option>
          </Select>
        </div>
      </Accordion>

      <Accordion title="Success & Redirect" badge={<CheckCircle2 className="h-3 w-3" />}>
        <div className="space-y-3">
          <div>
            <Label className="text-xs sm:text-sm">Success message</Label>
            <textarea
              value={form.successMessage || ''}
              onChange={(e) => onUpdate(['form', 'successMessage'], e.target.value)}
              placeholder="Thank you! Your submission has been received."
              className="mt-1 w-full h-16 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <p className="text-[10px] text-muted-foreground mt-1">Shown after successful form submission</p>
          </div>
          <div>
            <Label className="text-xs sm:text-sm">Redirect URL (optional)</Label>
            <Input value={form.redirectUrl || ''} onChange={(e) => onUpdate(['form', 'redirectUrl'], e.target.value)} placeholder="https://yoursite.com/thank-you" className="mt-1 h-9 text-sm" />
            <p className="text-[10px] text-muted-foreground mt-1">Redirect user after submission instead of showing message</p>
          </div>
        </div>
      </Accordion>

      <Accordion title="Integrations" badge={<ExternalLink className="h-3 w-3" />}>
        <div className="space-y-3">
          <div>
            <Label className="text-xs sm:text-sm">Webhook URL</Label>
            <Input value={form.webhookUrl || ''} onChange={(e) => onUpdate(['form', 'webhookUrl'], e.target.value)} placeholder="https://hooks.zapier.com/..." className="mt-1 h-9 text-sm" />
            <p className="text-[10px] text-muted-foreground mt-1">Send form data to Zapier, Make, or custom webhook</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-700 dark:text-blue-300">
                <strong>Integration tips:</strong>
                <ul className="mt-1 space-y-1 list-disc list-inside">
                  <li>Use Zapier to connect with 5000+ apps</li>
                  <li>Connect to Mailchimp, HubSpot, Salesforce</li>
                  <li>Send to Google Sheets for easy tracking</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Accordion>

      <Accordion title="Privacy notice">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox id="showPrivacyNotice" checked={form.showPrivacyNotice !== false} onChange={(e) => onUpdate(['form', 'showPrivacyNotice'], e.target.checked)} />
            <Label htmlFor="showPrivacyNotice" className="text-xs sm:text-sm">Show privacy notice below form</Label>
          </div>
          {form.showPrivacyNotice !== false && (
            <div>
              <Label className="text-xs sm:text-sm">Privacy notice text</Label>
              <Input value={form.privacyNoticeText || ''} onChange={(e) => onUpdate(['form', 'privacyNoticeText'], e.target.value)} placeholder="We respect your privacy. Unsubscribe at any time." className="mt-1 h-9 text-sm" />
            </div>
          )}
        </div>
      </Accordion>
    </div>
  </Card>
)

FormEditor.propTypes = {
  form: PropTypes.object.isRequired,
  onUpdate: PropTypes.func.isRequired,
}

// Template Selector Component
const TemplateSelector = ({ templates, onSelect, onClose }) => (
  <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
    <div className="bg-background rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
      <div className="p-4 border-b flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">Choose a Template</h3>
          <p className="text-sm text-muted-foreground">Start with a pre-designed template</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-accent rounded-md transition-colors text-xl">×</button>
      </div>
      <div className="p-4 overflow-y-auto max-h-[60vh]">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelect(template)}
              className="p-4 rounded-lg border border-input bg-card hover:border-primary hover:bg-accent/50 transition-all text-left group"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{template.preview}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm group-hover:text-primary transition-colors">{template.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{template.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  </div>
)

TemplateSelector.propTypes = {
  templates: PropTypes.array.isRequired,
  onSelect: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}

// Keyboard Shortcuts Help Component
const KeyboardShortcutsHelp = ({ onClose }) => {
  const shortcuts = [
    { keys: ['Ctrl', 'Z'], description: 'Undo' },
    { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo' },
    { keys: ['Ctrl', 'S'], description: 'Save' },
    { keys: ['Arrow Left/Right'], description: 'Navigate steps' },
    { keys: ['Esc'], description: 'Close dialogs' },
  ]

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-background rounded-xl shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Keyboard Shortcuts</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-accent rounded-md transition-colors text-xl">×</button>
        </div>
        <div className="p-4 space-y-2">
          {shortcuts.map((shortcut, idx) => (
            <div key={idx} className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">{shortcut.description}</span>
              <div className="flex items-center gap-1">
                {shortcut.keys.map((key, keyIdx) => (
                  <kbd key={keyIdx} className="px-2 py-1 text-xs font-mono bg-muted rounded border">{key}</kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

KeyboardShortcutsHelp.propTypes = {
  onClose: PropTypes.func.isRequired,
}

// Main App Component
function App() {
  const [builder, setBuilder] = useState('landing')
  const { state, setState, undo, redo, canUndo, canRedo, reset: resetHistory } = useUndo(buildInitialState())
  const [steps, setSteps] = useState({ landing: 1, newsletter: 1 })
  const [unlocked, setUnlocked] = useState({ landing: 1, newsletter: 1 })
  const [previewMode, setPreviewMode] = useState('desktop')
  const [zoom, setZoom] = useState(100)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)

  const { toasts, removeToast, toast } = useToast()
  const saveStatus = useAutoSave(state, saveState, 1000)

  const abstractRef = useRef(null)
  const newsAbstractRef = useRef(null)

  const updateState = useCallback((path, value) => {
    setState((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      let cursor = next
      for (let i = 0; i < path.length - 1; i += 1) {
        cursor = cursor[path[i]]
      }
      cursor[path[path.length - 1]] = value
      return next
    })
  }, [setState])

  const reset = useCallback(() => {
    clearState()
    resetHistory(createDefaultState())
    setSteps({ landing: 1, newsletter: 1 })
    setUnlocked({ landing: 1, newsletter: 1 })
    toast.success('Reset to default state')
  }, [resetHistory, toast])

  const currentStep = builder === 'landing' ? steps.landing : steps.newsletter
  const totalSteps = builder === 'landing' ? landingSteps.length : newsletterSteps.length

  const setStep = useCallback((value) => {
    const maxAllowed = unlocked[builder] + 1
    const nextValue = value > maxAllowed ? maxAllowed : value
    setSteps((prev) => ({ ...prev, [builder]: nextValue }))
    setUnlocked((prev) => ({ ...prev, [builder]: Math.max(prev[builder], nextValue) }))
  }, [builder, unlocked])

  const goToPrevStep = useCallback(() => {
    if (currentStep > 1) setStep(currentStep - 1)
  }, [currentStep, setStep])

  const goToNextStep = useCallback(() => {
    if (currentStep < totalSteps) setStep(currentStep + 1)
  }, [currentStep, totalSteps, setStep])

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'z', ctrl: true, action: undo, condition: () => canUndo },
    { key: 'z', ctrl: true, shift: true, action: redo, condition: () => canRedo },
    { key: 'y', ctrl: true, action: redo, condition: () => canRedo },
    { key: 's', ctrl: true, action: () => { saveState(state); toast.success('Saved!') } },
    { key: 'ArrowLeft', action: goToPrevStep },
    { key: 'ArrowRight', action: goToNextStep },
    { key: 'Escape', action: () => { setShowTemplates(false); setShowShortcuts(false) } },
  ], [canUndo, canRedo, state, goToPrevStep, goToNextStep])

  const handleAbstractPaste = useCallback((event) => {
    handlePaste(event, (clean) => {
      if (abstractRef.current) abstractRef.current.innerHTML = clean
      updateState(['content', 'abstract'], clean)
    })
  }, [updateState])

  const handleNewsAbstractPaste = useCallback((event) => {
    handlePaste(event, (clean) => {
      if (newsAbstractRef.current) newsAbstractRef.current.innerHTML = clean
      updateState(['newsletter', 'abstract'], clean)
    })
  }, [updateState])

  const handleApplyTemplate = useCallback((template) => {
    const newState = applyTemplate(state, template, builder)
    setState(newState)
    setShowTemplates(false)
    toast.success(`Applied "${template.name}" template`)
  }, [state, builder, setState, toast])

  const handleToast = useCallback((message, type) => {
    toast[type]?.(message) || toast.info(message)
  }, [toast])

  // Landing page editor content
  const landingEditor = useMemo(() => {
    const { layout, seo, analytics, accessibility, navbar, hero, heroButton, content, form, footer } = state
    switch (currentStep) {
      case 1:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Layout & Settings</h5>
            <div className="space-y-3">
              <Accordion title="Container settings" defaultOpen={true}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="fluidToggle" checked={layout.fluid} onChange={(e) => updateState(['layout', 'fluid'], e.target.checked)} />
                    <Label htmlFor="fluidToggle" className="text-xs sm:text-sm">Use full-width container</Label>
                  </div>
                  {!layout.fluid && (
                    <div>
                      <Label className="text-xs sm:text-sm">Max width (px)</Label>
                      <Input type="number" min={800} max={1600} value={layout.maxWidth || 1200} onChange={(e) => updateState(['layout', 'maxWidth'], Number(e.target.value))} className="mt-1 h-9 text-sm" />
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="SEO & Meta tags" badge={<Search className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Page title</Label>
                    <Input value={seo?.title || ''} onChange={(e) => updateState(['seo', 'title'], e.target.value)} placeholder="My Landing Page | Brand" className="mt-1 h-9 text-sm" />
                    <p className="text-[10px] text-muted-foreground mt-1">Recommended: 50-60 characters</p>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Meta description</Label>
                    <textarea
                      value={seo?.description || ''}
                      onChange={(e) => updateState(['seo', 'description'], e.target.value)}
                      placeholder="Brief description for search engines..."
                      className="mt-1 flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Recommended: 150-160 characters ({(seo?.description || '').length}/160)</p>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Keywords</Label>
                    <Input value={seo?.keywords || ''} onChange={(e) => updateState(['seo', 'keywords'], e.target.value)} placeholder="landing page, product, conversion" className="mt-1 h-9 text-sm" />
                  </div>
                  <ImageUploader label="Open Graph image (social preview)" value={seo?.ogImage || ''} onChange={(val) => updateState(['seo', 'ogImage'], val)} />
                </div>
              </Accordion>

              <Accordion title="Analytics & Tracking" badge={<Zap className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Google Analytics ID</Label>
                    <Input value={analytics?.googleAnalyticsId || ''} onChange={(e) => updateState(['analytics', 'googleAnalyticsId'], e.target.value)} placeholder="G-XXXXXXXXXX or UA-XXXXXXX-X" className="mt-1 h-9 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Facebook Pixel ID</Label>
                    <Input value={analytics?.facebookPixelId || ''} onChange={(e) => updateState(['analytics', 'facebookPixelId'], e.target.value)} placeholder="123456789012345" className="mt-1 h-9 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Custom &lt;head&gt; code</Label>
                    <textarea
                      value={analytics?.customHeadCode || ''}
                      onChange={(e) => updateState(['analytics', 'customHeadCode'], e.target.value)}
                      placeholder="<!-- Custom tracking scripts -->"
                      className="mt-1 flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>
              </Accordion>

              <Accordion title="Accessibility" badge={<Users className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="highContrast" checked={accessibility?.highContrast || false} onChange={(e) => updateState(['accessibility', 'highContrast'], e.target.checked)} />
                    <Label htmlFor="highContrast" className="text-xs sm:text-sm">High contrast mode</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="reducedMotion" checked={accessibility?.reducedMotion || false} onChange={(e) => updateState(['accessibility', 'reducedMotion'], e.target.checked)} />
                    <Label htmlFor="reducedMotion" className="text-xs sm:text-sm">Reduced motion (disable animations)</Label>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Base font scale (%)</Label>
                    <Input type="number" min={80} max={150} value={accessibility?.fontScale || 100} onChange={(e) => updateState(['accessibility', 'fontScale'], Number(e.target.value))} className="mt-1 h-9 text-sm" />
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 2:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Navbar</h5>
            <div className="space-y-3 sm:space-y-4">
              <Accordion title="Announcement bar" badge={<Megaphone className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showAnnouncement" checked={navbar.showAnnouncement || false} onChange={(e) => updateState(['navbar', 'showAnnouncement'], e.target.checked)} />
                    <Label htmlFor="showAnnouncement" className="text-xs sm:text-sm">Show announcement bar</Label>
                  </div>
                  {navbar.showAnnouncement && (
                    <>
                      <div>
                        <Label className="text-xs sm:text-sm">Announcement text</Label>
                        <Input value={navbar.announcementText || ''} onChange={(e) => updateState(['navbar', 'announcementText'], e.target.value)} placeholder="🎉 Special offer - 20% off today!" className="mt-1 h-9 text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <ColorPicker label="Background" value={navbar.announcementBgColor || '#3b82f6'} onChange={(val) => updateState(['navbar', 'announcementBgColor'], val)} />
                        <ColorPicker label="Text color" value={navbar.announcementTextColor || '#ffffff'} onChange={(val) => updateState(['navbar', 'announcementTextColor'], val)} />
                      </div>
                    </>
                  )}
                </div>
              </Accordion>

              <Accordion title="Logo & branding" defaultOpen={true}>
                <div className="space-y-3">
                  <ColorPicker label="Background color" value={navbar.bgColor} onChange={(val) => updateState(['navbar', 'bgColor'], val)} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <ImageUploader label="Primary logo" value={navbar.logo} onChange={(val) => updateState(['navbar', 'logo'], val)} />
                    <ImageUploader label="Secondary logo" value={navbar.secondaryLogo} onChange={(val) => updateState(['navbar', 'secondaryLogo'], val)} />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Logo link URL</Label>
                    <Input value={navbar.link || ''} onChange={(e) => updateState(['navbar', 'link'], e.target.value)} placeholder="https://example.com" className="mt-1 h-9 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Logo alignment</Label>
                      <Select value={navbar.align} onChange={(e) => updateState(['navbar', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <div className="flex items-center gap-2 h-9">
                        <Checkbox id="stickyNav" checked={navbar.sticky || false} onChange={(e) => updateState(['navbar', 'sticky'], e.target.checked)} />
                        <Label htmlFor="stickyNav" className="text-xs sm:text-sm">Sticky navbar</Label>
                      </div>
                    </div>
                  </div>
                </div>
              </Accordion>

              <Accordion title="Navigation links" badge={`${(navbar.navLinks || []).length}`}>
                <div className="space-y-3">
                  <p className="text-[10px] text-muted-foreground">Add navigation links to your navbar</p>
                  {(navbar.navLinks || []).map((link, idx) => (
                    <div key={link.id} className="flex items-center gap-2 p-2 bg-secondary/30 rounded-md">
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                      <Input value={link.text} onChange={(e) => {
                        const updated = [...(navbar.navLinks || [])]
                        updated[idx] = { ...updated[idx], text: e.target.value }
                        updateState(['navbar', 'navLinks'], updated)
                      }} placeholder="Link text" className="h-8 text-sm flex-1" />
                      <Input value={link.url} onChange={(e) => {
                        const updated = [...(navbar.navLinks || [])]
                        updated[idx] = { ...updated[idx], url: e.target.value }
                        updateState(['navbar', 'navLinks'], updated)
                      }} placeholder="URL" className="h-8 text-sm flex-1" />
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                        updateState(['navbar', 'navLinks'], (navbar.navLinks || []).filter((_, i) => i !== idx))
                      }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full" onClick={() => {
                    updateState(['navbar', 'navLinks'], [...(navbar.navLinks || []), { id: crypto.randomUUID(), text: 'Link', url: '#' }])
                  }}>
                    <Plus className="h-4 w-4 mr-1" /> Add link
                  </Button>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 3:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Hero Section</h5>
            <div className="space-y-3">
              <Accordion title="Background" defaultOpen={true}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Background type</Label>
                    <Select value={hero.type} onChange={(e) => updateState(['hero', 'type'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="color">Solid Color</option>
                      <option value="gradient">Gradient</option>
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </Select>
                  </div>
                  {hero.type === 'color' && (
                    <ColorPicker label="Background color" value={hero.bgColor} onChange={(val) => updateState(['hero', 'bgColor'], val)} />
                  )}
                  {hero.type === 'gradient' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <ColorPicker label="From color" value={hero.bgGradient?.from || '#667eea'} onChange={(val) => updateState(['hero', 'bgGradient'], { ...hero.bgGradient, from: val })} />
                        <ColorPicker label="To color" value={hero.bgGradient?.to || '#764ba2'} onChange={(val) => updateState(['hero', 'bgGradient'], { ...hero.bgGradient, to: val })} />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Direction</Label>
                        <Select value={hero.bgGradient?.direction || 'to-r'} onChange={(e) => updateState(['hero', 'bgGradient'], { ...hero.bgGradient, direction: e.target.value })} className="mt-1 h-9 text-sm">
                          <option value="to-r">Left → Right</option>
                          <option value="to-l">Right → Left</option>
                          <option value="to-b">Top → Bottom</option>
                          <option value="to-t">Bottom → Top</option>
                          <option value="to-br">Diagonal ↘</option>
                          <option value="to-bl">Diagonal ↙</option>
                        </Select>
                      </div>
                    </div>
                  )}
                  {hero.type === 'image' && (
                    <div className="space-y-3">
                      <ImageUploader label="Hero background image" value={hero.bgImage} onChange={(val) => updateState(['hero', 'bgImage'], val)} />
                      <div className="flex items-center gap-2">
                        <Checkbox id="enableOverlay" checked={hero.bgOverlay?.enabled || false} onChange={(e) => updateState(['hero', 'bgOverlay'], { ...hero.bgOverlay, enabled: e.target.checked })} />
                        <Label htmlFor="enableOverlay" className="text-xs sm:text-sm">Add color overlay</Label>
                      </div>
                      {hero.bgOverlay?.enabled && (
                        <div className="grid grid-cols-2 gap-3">
                          <ColorPicker label="Overlay color" value={hero.bgOverlay?.color || '#000000'} onChange={(val) => updateState(['hero', 'bgOverlay'], { ...hero.bgOverlay, color: val })} />
                          <div>
                            <Label className="text-xs sm:text-sm">Opacity (%)</Label>
                            <Input type="number" min={0} max={100} value={hero.bgOverlay?.opacity || 40} onChange={(e) => updateState(['hero', 'bgOverlay'], { ...hero.bgOverlay, opacity: Number(e.target.value) })} className="mt-1 h-9 text-sm" />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {hero.type === 'video' && (
                    <div>
                      <Label className="text-xs sm:text-sm">Video embed URL (YouTube/Vimeo)</Label>
                      <Input value={hero.bgVideo || ''} onChange={(e) => updateState(['hero', 'bgVideo'], e.target.value)} placeholder="https://youtube.com/embed/..." className="mt-1 h-9 text-sm" />
                      <p className="text-[10px] text-muted-foreground mt-1">Use embed URL format for best results</p>
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Title & subtitle" defaultOpen={true}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Title</Label>
                    <Input value={hero.title} onChange={(e) => updateState(['hero', 'title'], e.target.value)} className="mt-1 h-9 text-sm" />
                    <p className="text-[10px] text-muted-foreground mt-1">{hero.title.length}/60 characters recommended</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <ColorPicker label="Title color" value={hero.titleColor} onChange={(val) => updateState(['hero', 'titleColor'], val)} />
                    <div>
                      <Label className="text-xs sm:text-sm">Title size</Label>
                      <Select value={hero.titleSize || 'xl'} onChange={(e) => updateState(['hero', 'titleSize'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="lg">Large</option>
                        <option value="xl">Extra Large</option>
                        <option value="2xl">2X Large</option>
                        <option value="3xl">3X Large</option>
                      </Select>
                    </div>
                  </div>
                  <div className="rounded-md border bg-secondary/30 p-2 sm:p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Checkbox id="showSubtitle" checked={hero.showSubtitle} onChange={(e) => updateState(['hero', 'showSubtitle'], e.target.checked)} />
                      <Label htmlFor="showSubtitle" className="text-xs sm:text-sm">Show subtitle</Label>
                    </div>
                    {hero.showSubtitle && (
                      <textarea value={hero.subtitle || ''} onChange={(e) => updateState(['hero', 'subtitle'], e.target.value)} placeholder="Supporting text that explains your value proposition..." className="mt-2 w-full h-16 rounded-md border border-input bg-background px-3 py-2 text-sm" />
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Title alignment</Label>
                      <Select value={hero.titleAlign || 'start'} onChange={(e) => updateState(['hero', 'titleAlign'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Subtitle alignment</Label>
                      <Select value={hero.subtitleAlign || 'start'} onChange={(e) => updateState(['hero', 'subtitleAlign'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Vertical padding (px)</Label>
                      <Input type="number" min={24} max={160} value={hero.paddingY} onChange={(e) => updateState(['hero', 'paddingY'], Number(e.target.value) || 48)} className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                </div>
              </Accordion>

              <Accordion title="Call-to-action button">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showHeroBtn" checked={hero.showButton} onChange={(e) => updateState(['hero', 'showButton'], e.target.checked)} />
                    <Label htmlFor="showHeroBtn" className="text-xs sm:text-sm">Show hero button</Label>
                  </div>
                  {hero.showButton && (
                    <div className="space-y-3 mt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <div>
                          <Label className="text-xs sm:text-sm">Button text</Label>
                          <Input value={heroButton.text} onChange={(e) => updateState(['heroButton', 'text'], e.target.value)} className="mt-1 h-9 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs sm:text-sm">Button link</Label>
                          <Input value={heroButton.link || '#'} onChange={(e) => updateState(['heroButton', 'link'], e.target.value)} placeholder="#signup or https://..." className="mt-1 h-9 text-sm" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs sm:text-sm">Button width</Label>
                          <Select value={heroButton.width} onChange={(e) => updateState(['heroButton', 'width'], e.target.value)} className="mt-1 h-9 text-sm">
                            <option value="sm">Small</option>
                            <option value="md">Medium</option>
                            <option value="lg">Large</option>
                            <option value="full">Full Width</option>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs sm:text-sm">Button style</Label>
                          <Select value={heroButton.style || 'solid'} onChange={(e) => updateState(['heroButton', 'style'], e.target.value)} className="mt-1 h-9 text-sm">
                            <option value="solid">Solid</option>
                            <option value="outline">Outline</option>
                            <option value="ghost">Ghost</option>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <ColorPicker label="Button background" value={heroButton.bgColor} onChange={(val) => updateState(['heroButton', 'bgColor'], val)} />
                        <ColorPicker label="Button text color" value={heroButton.textColor} onChange={(val) => updateState(['heroButton', 'textColor'], val)} />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Button alignment</Label>
                        <Select value={heroButton.align} onChange={(e) => updateState(['heroButton', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                          <option value="start">Left</option>
                          <option value="center">Center</option>
                          <option value="end">Right</option>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Trust indicators" badge={<Shield className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showTrustBadge" checked={hero.showTrustBadge || false} onChange={(e) => updateState(['hero', 'showTrustBadge'], e.target.checked)} />
                    <Label htmlFor="showTrustBadge" className="text-xs sm:text-sm">Show trust badge</Label>
                  </div>
                  {hero.showTrustBadge && (
                    <div className="space-y-3 mt-2">
                      <div>
                        <Label className="text-xs sm:text-sm">Trust badge text</Label>
                        <Input value={hero.trustBadgeText || ''} onChange={(e) => updateState(['hero', 'trustBadgeText'], e.target.value)} placeholder="✓ Trusted by 10,000+ companies" className="mt-1 h-9 text-sm" />
                      </div>
                      <p className="text-[10px] text-muted-foreground">Add company logos or trust seals in the Content section</p>
                    </div>
                  )}
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 4:
        return <ContentEditor content={content} abstractRef={abstractRef} onPaste={handleAbstractPaste} onUpdate={updateState} />
      case 5:
        return <FormEditor form={form} onUpdate={updateState} />
      case 6:
      default:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Footer</h5>
            <div className="space-y-3">
              <Accordion title="Branding & Colors" defaultOpen={true}>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <ColorPicker label="Background" value={footer.bgColor} onChange={(val) => updateState(['footer', 'bgColor'], val)} />
                    <ColorPicker label="Text color" value={footer.textColor} onChange={(val) => updateState(['footer', 'textColor'], val)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Brand name</Label>
                      <Input value={footer.brandName || ''} onChange={(e) => updateState(['footer', 'brandName'], e.target.value)} placeholder="Company Name" className="mt-1 h-9 text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Brand URL</Label>
                      <Input value={footer.brandUrl || ''} onChange={(e) => updateState(['footer', 'brandUrl'], e.target.value)} placeholder="https://example.com" className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="showCopyright" checked={footer.showCopyright !== false} onChange={(e) => updateState(['footer', 'showCopyright'], e.target.checked)} />
                    <Label htmlFor="showCopyright" className="text-xs sm:text-sm">Show copyright with current year</Label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Alignment</Label>
                      <Select value={footer.align} onChange={(e) => updateState(['footer', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Vertical padding (px)</Label>
                      <Input type="number" min={12} max={120} value={footer.paddingY} onChange={(e) => updateState(['footer', 'paddingY'], Number(e.target.value) || 24)} className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                </div>
              </Accordion>

              <Accordion title="Social links" badge={<Share2 className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showSocialLinks" checked={footer.showSocialLinks || false} onChange={(e) => updateState(['footer', 'showSocialLinks'], e.target.checked)} />
                    <Label htmlFor="showSocialLinks" className="text-xs sm:text-sm">Show social links</Label>
                  </div>
                  {footer.showSocialLinks && (
                    <>
                      {(footer.socialLinks || []).map((link, idx) => (
                        <div key={link.id} className="flex items-center gap-2 p-2 bg-secondary/30 rounded-md">
                          <Select value={link.platform} onChange={(e) => {
                            const updated = [...(footer.socialLinks || [])]
                            updated[idx] = { ...updated[idx], platform: e.target.value }
                            updateState(['footer', 'socialLinks'], updated)
                          }} className="h-8 text-sm w-28">
                            <option value="twitter">Twitter/X</option>
                            <option value="linkedin">LinkedIn</option>
                            <option value="facebook">Facebook</option>
                            <option value="instagram">Instagram</option>
                            <option value="youtube">YouTube</option>
                            <option value="tiktok">TikTok</option>
                            <option value="github">GitHub</option>
                          </Select>
                          <Input value={link.url} onChange={(e) => {
                            const updated = [...(footer.socialLinks || [])]
                            updated[idx] = { ...updated[idx], url: e.target.value }
                            updateState(['footer', 'socialLinks'], updated)
                          }} placeholder="Profile URL" className="h-8 text-sm flex-1" />
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                            updateState(['footer', 'socialLinks'], (footer.socialLinks || []).filter((_, i) => i !== idx))
                          }}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" className="w-full" onClick={() => {
                        updateState(['footer', 'socialLinks'], [...(footer.socialLinks || []), { id: crypto.randomUUID(), platform: 'twitter', url: '' }])
                      }}>
                        <Plus className="h-4 w-4 mr-1" /> Add social link
                      </Button>
                    </>
                  )}
                </div>
              </Accordion>

              <Accordion title="Legal links" badge={<Link className="h-3 w-3" />}>
                <div className="space-y-3">
                  {(footer.legalLinks || []).map((link, idx) => (
                    <div key={link.id} className="flex items-center gap-2 p-2 bg-secondary/30 rounded-md">
                      <Input value={link.text} onChange={(e) => {
                        const updated = [...(footer.legalLinks || [])]
                        updated[idx] = { ...updated[idx], text: e.target.value }
                        updateState(['footer', 'legalLinks'], updated)
                      }} placeholder="Link text" className="h-8 text-sm flex-1" />
                      <Input value={link.url} onChange={(e) => {
                        const updated = [...(footer.legalLinks || [])]
                        updated[idx] = { ...updated[idx], url: e.target.value }
                        updateState(['footer', 'legalLinks'], updated)
                      }} placeholder="URL" className="h-8 text-sm flex-1" />
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                        updateState(['footer', 'legalLinks'], (footer.legalLinks || []).filter((_, i) => i !== idx))
                      }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full" onClick={() => {
                    updateState(['footer', 'legalLinks'], [...(footer.legalLinks || []), { id: crypto.randomUUID(), text: 'Link', url: '#' }])
                  }}>
                    <Plus className="h-4 w-4 mr-1" /> Add legal link
                  </Button>
                </div>
              </Accordion>

              <Accordion title="Service provider">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Provider name</Label>
                      <Input value={footer.serviceProvider || ''} onChange={(e) => updateState(['footer', 'serviceProvider'], e.target.value)} placeholder="Provider Name" className="mt-1 h-9 text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Provider URL</Label>
                      <Input value={footer.serviceProviderUrl || ''} onChange={(e) => updateState(['footer', 'serviceProviderUrl'], e.target.value)} placeholder="https://provider.com" className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Add "Powered by" attribution to your footer</p>
                </div>
              </Accordion>
            </div>
          </Card>
        )
    }
  }, [currentStep, state, updateState, handleAbstractPaste])

  // Newsletter editor content
  const newsletterEditor = useMemo(() => {
    const { newsletter: ns } = state
    switch (currentStep) {
      case 1:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Email Header</h5>
            <div className="space-y-3">
              <Accordion title="Preheader text" defaultOpen={true} badge={<Mail className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Preheader (preview text)</Label>
                    <Input value={ns.preheader || ''} onChange={(e) => updateState(['newsletter', 'preheader'], e.target.value)} placeholder="Preview text shown in email clients..." className="mt-1 h-9 text-sm" />
                    <p className="text-[10px] text-muted-foreground mt-1">This text appears in the inbox preview. Keep it under 100 characters. ({(ns.preheader || '').length}/100)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="showViewOnline" checked={ns.showViewOnline !== false} onChange={(e) => updateState(['newsletter', 'showViewOnline'], e.target.checked)} />
                    <Label htmlFor="showViewOnline" className="text-xs sm:text-sm">Show "View in browser" link</Label>
                  </div>
                  {ns.showViewOnline !== false && (
                    <div>
                      <Label className="text-xs sm:text-sm">Link text</Label>
                      <Input value={ns.viewOnlineText || 'View in browser'} onChange={(e) => updateState(['newsletter', 'viewOnlineText'], e.target.value)} className="mt-1 h-9 text-sm" />
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Logo & Branding">
                <div className="space-y-3">
                  <ColorPicker label="Background" value={ns.navbar.bgColor} onChange={(val) => updateState(['newsletter', 'navbar', 'bgColor'], val)} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <ImageUploader label="Primary logo" value={ns.navbar.logo} onChange={(val) => updateState(['newsletter', 'navbar', 'logo'], val)} />
                    <ImageUploader label="Secondary logo" value={ns.navbar.secondaryLogo} onChange={(val) => updateState(['newsletter', 'navbar', 'secondaryLogo'], val)} />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Logo alignment</Label>
                    <Select value={ns.navbar.align} onChange={(e) => updateState(['newsletter', 'navbar', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="start">Left</option>
                      <option value="center">Center</option>
                      <option value="end">Right</option>
                    </Select>
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 2:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Hero Section</h5>
            <div className="space-y-3">
              <Accordion title="Background" defaultOpen={true}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Background type</Label>
                    <Select value={ns.hero.type} onChange={(e) => updateState(['newsletter', 'hero', 'type'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="color">Solid Color</option>
                      <option value="gradient">Gradient</option>
                      <option value="image">Image</option>
                    </Select>
                  </div>
                  {ns.hero.type === 'color' && (
                    <ColorPicker label="Background color" value={ns.hero.bgColor} onChange={(val) => updateState(['newsletter', 'hero', 'bgColor'], val)} />
                  )}
                  {ns.hero.type === 'gradient' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <ColorPicker label="From color" value={ns.hero.bgGradient?.from || '#667eea'} onChange={(val) => updateState(['newsletter', 'hero', 'bgGradient'], { ...ns.hero.bgGradient, from: val })} />
                        <ColorPicker label="To color" value={ns.hero.bgGradient?.to || '#764ba2'} onChange={(val) => updateState(['newsletter', 'hero', 'bgGradient'], { ...ns.hero.bgGradient, to: val })} />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Direction</Label>
                        <Select value={ns.hero.bgGradient?.direction || 'to-r'} onChange={(e) => updateState(['newsletter', 'hero', 'bgGradient'], { ...ns.hero.bgGradient, direction: e.target.value })} className="mt-1 h-9 text-sm">
                          <option value="to-r">Left → Right</option>
                          <option value="to-b">Top → Bottom</option>
                        </Select>
                      </div>
                    </div>
                  )}
                  {ns.hero.type === 'image' && (
                    <ImageUploader label="Hero background" value={ns.hero.bgImage} onChange={(val) => updateState(['newsletter', 'hero', 'bgImage'], val)} />
                  )}
                </div>
              </Accordion>

              <Accordion title="Title & Content" defaultOpen={true}>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Title</Label>
                    <Input value={ns.hero.title} onChange={(e) => updateState(['newsletter', 'hero', 'title'], e.target.value)} className="mt-1 h-9 text-sm" />
                  </div>
                  <ColorPicker label="Title color" value={ns.hero.titleColor} onChange={(val) => updateState(['newsletter', 'hero', 'titleColor'], val)} />
                  <div className="rounded-md border bg-secondary/30 p-2 sm:p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Checkbox id="newsShowSubtitle" checked={ns.hero.showSubtitle} onChange={(e) => updateState(['newsletter', 'hero', 'showSubtitle'], e.target.checked)} />
                      <Label htmlFor="newsShowSubtitle" className="text-xs sm:text-sm">Show subtitle</Label>
                    </div>
                    {ns.hero.showSubtitle && (
                      <textarea value={ns.hero.subtitle || ''} onChange={(e) => updateState(['newsletter', 'hero', 'subtitle'], e.target.value)} placeholder="Enter subtitle..." className="mt-2 w-full h-16 rounded-md border border-input bg-background px-3 py-2 text-sm" />
                    )}
                  </div>
                </div>
              </Accordion>

              <Accordion title="Hero Button">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="newsShowHeroBtn" checked={ns.hero.showButton} onChange={(e) => updateState(['newsletter', 'hero', 'showButton'], e.target.checked)} />
                    <Label htmlFor="newsShowHeroBtn" className="text-xs sm:text-sm">Show hero button</Label>
                  </div>
                  {ns.hero.showButton && (
                    <div className="space-y-3 mt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <div>
                          <Label className="text-xs sm:text-sm">Button text</Label>
                          <Input value={ns.heroButton?.text || 'Learn More'} onChange={(e) => updateState(['newsletter', 'heroButton', 'text'], e.target.value)} className="mt-1 h-9 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs sm:text-sm">Button width</Label>
                          <Select value={ns.heroButton?.width || 'md'} onChange={(e) => updateState(['newsletter', 'heroButton', 'width'], e.target.value)} className="mt-1 h-9 text-sm">
                            <option value="sm">Small</option>
                            <option value="md">Medium</option>
                            <option value="lg">Large</option>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <ColorPicker label="Button background" value={ns.heroButton?.bgColor || '#ffffff'} onChange={(val) => updateState(['newsletter', 'heroButton', 'bgColor'], val)} />
                        <ColorPicker label="Button text color" value={ns.heroButton?.textColor || '#000000'} onChange={(val) => updateState(['newsletter', 'heroButton', 'textColor'], val)} />
                      </div>
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Hero Image">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="newsShowHeroImg" checked={ns.hero.showImage} onChange={(e) => updateState(['newsletter', 'hero', 'showImage'], e.target.checked)} />
                    <Label htmlFor="newsShowHeroImg" className="text-xs sm:text-sm">Add hero image (splits layout)</Label>
                  </div>
                  {ns.hero.showImage && (
                    <ImageUploader label="Hero image" value={ns.hero.heroImage || ''} onChange={(val) => updateState(['newsletter', 'hero', 'heroImage'], val)} />
                  )}
                </div>
              </Accordion>

              <Accordion title="Countdown Timer" badge={<Timer className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showCountdown" checked={ns.hero.showCountdown || false} onChange={(e) => updateState(['newsletter', 'hero', 'showCountdown'], e.target.checked)} />
                    <Label htmlFor="showCountdown" className="text-xs sm:text-sm">Show countdown timer</Label>
                  </div>
                  {ns.hero.showCountdown && (
                    <>
                      <div>
                        <Label className="text-xs sm:text-sm">Countdown label</Label>
                        <Input value={ns.hero.countdownLabel || 'Offer ends in:'} onChange={(e) => updateState(['newsletter', 'hero', 'countdownLabel'], e.target.value)} className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">End date</Label>
                        <Input type="datetime-local" value={ns.hero.countdownDate || ''} onChange={(e) => updateState(['newsletter', 'hero', 'countdownDate'], e.target.value)} className="mt-1 h-9 text-sm" />
                      </div>
                      <p className="text-[10px] text-muted-foreground">Note: Static countdown shown in email. For live timers, use a third-party service.</p>
                    </>
                  )}
                </div>
              </Accordion>

              <Accordion title="Alignment & Spacing">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Title alignment</Label>
                      <Select value={ns.hero.titleAlign || 'center'} onChange={(e) => updateState(['newsletter', 'hero', 'titleAlign'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Subtitle alignment</Label>
                      <Select value={ns.hero.subtitleAlign || 'center'} onChange={(e) => updateState(['newsletter', 'hero', 'subtitleAlign'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Button alignment</Label>
                      <Select value={ns.hero.buttonAlign || 'center'} onChange={(e) => updateState(['newsletter', 'hero', 'buttonAlign'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Vertical padding (px)</Label>
                    <Input type="number" min={16} max={140} value={ns.hero.paddingY} onChange={(e) => updateState(['newsletter', 'hero', 'paddingY'], Number(e.target.value) || 32)} className="mt-1 h-9 text-sm" />
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 3:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Thumbnail / Featured Image</h5>
            <div className="space-y-2 sm:space-y-3">
              <Accordion title="Image Upload" defaultOpen>
                <div className="space-y-3">
                  <ImageUploader label="Image" value={ns.thumbnail.image} onChange={(val) => updateState(['newsletter', 'thumbnail', 'image'], val)} />
                  <div>
                    <Label className="text-xs sm:text-sm">Alt text (for accessibility)</Label>
                    <Input value={ns.thumbnail.alt || ''} onChange={(e) => updateState(['newsletter', 'thumbnail', 'alt'], e.target.value)} placeholder="Describe the image for screen readers" className="mt-1 h-9 text-sm" />
                  </div>
                </div>
              </Accordion>

              <Accordion title="Display Settings">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Display mode</Label>
                    <Select value={ns.thumbnail.mode} onChange={(e) => updateState(['newsletter', 'thumbnail', 'mode'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="full">Full width (650-700px)</option>
                      <option value="medium">Medium centered (500-550px)</option>
                      <option value="small">Small centered (350-400px)</option>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Border radius</Label>
                    <Select value={ns.thumbnail.borderRadius || 'none'} onChange={(e) => updateState(['newsletter', 'thumbnail', 'borderRadius'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="none">None</option>
                      <option value="sm">Small (4px)</option>
                      <option value="md">Medium (8px)</option>
                      <option value="lg">Large (16px)</option>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="thumbShadow" checked={ns.thumbnail.shadow || false} onChange={(e) => updateState(['newsletter', 'thumbnail', 'shadow'], e.target.checked)} />
                    <Label htmlFor="thumbShadow" className="text-xs sm:text-sm">Add drop shadow</Label>
                  </div>
                </div>
              </Accordion>

              <Accordion title="Link & Caption">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Image link URL (optional)</Label>
                    <Input value={ns.thumbnail.link || ''} onChange={(e) => updateState(['newsletter', 'thumbnail', 'link'], e.target.value)} placeholder="https://" className="mt-1 h-9 text-sm" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="thumbCaption" checked={ns.thumbnail.showCaption || false} onChange={(e) => updateState(['newsletter', 'thumbnail', 'showCaption'], e.target.checked)} />
                    <Label htmlFor="thumbCaption" className="text-xs sm:text-sm">Show caption</Label>
                  </div>
                  {ns.thumbnail.showCaption && (
                    <div>
                      <Label className="text-xs sm:text-sm">Caption text</Label>
                      <Input value={ns.thumbnail.caption || ''} onChange={(e) => updateState(['newsletter', 'thumbnail', 'caption'], e.target.value)} placeholder="Image caption..." className="mt-1 h-9 text-sm" />
                    </div>
                  )}
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 4:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Content / Abstract</h5>
            <div className="space-y-2 sm:space-y-3">
              <Accordion title="Main Content" defaultOpen>
                <div className="space-y-3">
                  <div
                    className="min-h-[100px] sm:min-h-[140px] w-full rounded-md border border-input bg-background px-2 sm:px-3 py-2 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-text"
                    contentEditable
                    ref={newsAbstractRef}
                    suppressContentEditableWarning
                    onInput={(e) => updateState(['newsletter', 'abstract'], e.currentTarget.innerHTML)}
                    onPaste={handleNewsAbstractPaste}
                    dangerouslySetInnerHTML={{ __html: ns.abstract }}
                  />
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Preserves headings, paragraphs, lists. Use Ctrl+B for bold, Ctrl+I for italic.</p>
                </div>
              </Accordion>

              <Accordion title="Pull Quote" badge={<Quote className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showPullQuote" checked={ns.showPullQuote || false} onChange={(e) => updateState(['newsletter', 'showPullQuote'], e.target.checked)} />
                    <Label htmlFor="showPullQuote" className="text-xs sm:text-sm">Add pull quote highlight</Label>
                  </div>
                  {ns.showPullQuote && (
                    <>
                      <div>
                        <Label className="text-xs sm:text-sm">Quote text</Label>
                        <textarea
                          className="mt-1 flex min-h-[60px] w-full rounded-md border border-input bg-background px-2 sm:px-3 py-2 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          value={ns.pullQuote || ''}
                          onChange={(e) => updateState(['newsletter', 'pullQuote'], e.target.value)}
                          placeholder="A compelling quote to highlight..."
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <ColorPicker label="Quote background" value={ns.pullQuoteBg || '#f3f4f6'} onChange={(val) => updateState(['newsletter', 'pullQuoteBg'], val)} />
                        <ColorPicker label="Border color" value={ns.pullQuoteBorder || '#3b82f6'} onChange={(val) => updateState(['newsletter', 'pullQuoteBorder'], val)} />
                      </div>
                    </>
                  )}
                </div>
              </Accordion>

              <Accordion title="Alignment & Spacing">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Text alignment</Label>
                      <Select value={ns.abstractAlign} onChange={(e) => updateState(['newsletter', 'abstractAlign'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Vertical padding (px)</Label>
                      <Input type="number" min={12} max={140} value={ns.abstractPaddingY} onChange={(e) => updateState(['newsletter', 'abstractPaddingY'], Number(e.target.value) || 24)} className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Line height</Label>
                    <Select value={ns.abstractLineHeight || '1.6'} onChange={(e) => updateState(['newsletter', 'abstractLineHeight'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="1.4">Tight (1.4)</option>
                      <option value="1.6">Normal (1.6)</option>
                      <option value="1.8">Relaxed (1.8)</option>
                      <option value="2">Loose (2.0)</option>
                    </Select>
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 5:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Call-to-Action Button</h5>
            <div className="space-y-2 sm:space-y-3">
              <Accordion title="Button Text & Link" defaultOpen>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Button text</Label>
                    <Input value={ns.button.text} onChange={(e) => updateState(['newsletter', 'button', 'text'], e.target.value)} className="mt-1 h-9 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Button link URL</Label>
                    <Input value={ns.button.link || ''} onChange={(e) => updateState(['newsletter', 'button', 'link'], e.target.value)} placeholder="https://" className="mt-1 h-9 text-sm" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="btnTracking" checked={ns.button.enableTracking || false} onChange={(e) => updateState(['newsletter', 'button', 'enableTracking'], e.target.checked)} />
                    <Label htmlFor="btnTracking" className="text-xs sm:text-sm">Add UTM tracking parameters</Label>
                  </div>
                  {ns.button.enableTracking && (
                    <div className="pl-4 border-l-2 border-border space-y-2">
                      <div>
                        <Label className="text-xs sm:text-sm">UTM Source</Label>
                        <Input value={ns.button.utmSource || 'newsletter'} onChange={(e) => updateState(['newsletter', 'button', 'utmSource'], e.target.value)} className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">UTM Medium</Label>
                        <Input value={ns.button.utmMedium || 'email'} onChange={(e) => updateState(['newsletter', 'button', 'utmMedium'], e.target.value)} className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">UTM Campaign</Label>
                        <Input value={ns.button.utmCampaign || ''} onChange={(e) => updateState(['newsletter', 'button', 'utmCampaign'], e.target.value)} placeholder="campaign-name" className="mt-1 h-9 text-sm" />
                      </div>
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Button Style">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Button width</Label>
                    <Select value={ns.button.width} onChange={(e) => updateState(['newsletter', 'button', 'width'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                      <option value="full">Full width</option>
                    </Select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <ColorPicker label="Background" value={ns.button.bgColor} onChange={(val) => updateState(['newsletter', 'button', 'bgColor'], val)} />
                    <ColorPicker label="Text color" value={ns.button.textColor} onChange={(val) => updateState(['newsletter', 'button', 'textColor'], val)} />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Border radius</Label>
                    <Select value={ns.button.borderRadius || 'md'} onChange={(e) => updateState(['newsletter', 'button', 'borderRadius'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="none">None (0px)</option>
                      <option value="sm">Small (4px)</option>
                      <option value="md">Medium (8px)</option>
                      <option value="lg">Large (16px)</option>
                      <option value="full">Pill (999px)</option>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="btnBorder" checked={ns.button.showBorder || false} onChange={(e) => updateState(['newsletter', 'button', 'showBorder'], e.target.checked)} />
                    <Label htmlFor="btnBorder" className="text-xs sm:text-sm">Add border</Label>
                  </div>
                  {ns.button.showBorder && (
                    <ColorPicker label="Border color" value={ns.button.borderColor || '#000000'} onChange={(val) => updateState(['newsletter', 'button', 'borderColor'], val)} />
                  )}
                </div>
              </Accordion>

              <Accordion title="Alignment">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Button alignment</Label>
                    <Select value={ns.button.align || 'center'} onChange={(e) => updateState(['newsletter', 'button', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="start">Left</option>
                      <option value="center">Center</option>
                      <option value="end">Right</option>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Top margin (px)</Label>
                    <Input type="number" min={0} max={60} value={ns.button.marginTop || 16} onChange={(e) => updateState(['newsletter', 'button', 'marginTop'], Number(e.target.value))} className="mt-1 h-9 text-sm" />
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 6:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Divider / Separator</h5>
            <div className="space-y-2 sm:space-y-3">
              <Accordion title="Divider Style" defaultOpen>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Style</Label>
                    <Select value={ns.divider.style || 'solid'} onChange={(e) => updateState(['newsletter', 'divider', 'style'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="solid">Solid line</option>
                      <option value="dashed">Dashed line</option>
                      <option value="dotted">Dotted line</option>
                      <option value="double">Double line</option>
                      <option value="spacer">Spacer (no line)</option>
                    </Select>
                  </div>
                  {ns.divider.style !== 'spacer' && (
                    <>
                      <ColorPicker label="Color" value={ns.divider.color} onChange={(val) => updateState(['newsletter', 'divider', 'color'], val)} />
                      <div>
                        <Label className="text-xs sm:text-sm">Thickness (px)</Label>
                        <Input type="number" min={1} max={8} value={ns.divider.thickness} onChange={(e) => updateState(['newsletter', 'divider', 'thickness'], Number(e.target.value) || 1)} className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Width</Label>
                        <Select value={ns.divider.width || '100'} onChange={(e) => updateState(['newsletter', 'divider', 'width'], e.target.value)} className="mt-1 h-9 text-sm">
                          <option value="100">Full width (100%)</option>
                          <option value="75">Three quarters (75%)</option>
                          <option value="50">Half (50%)</option>
                          <option value="25">Quarter (25%)</option>
                        </Select>
                      </div>
                    </>
                  )}
                </div>
              </Accordion>

              <Accordion title="Spacing">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Top spacing (px)</Label>
                      <Input type="number" min={0} max={80} value={ns.divider.marginTop || 24} onChange={(e) => updateState(['newsletter', 'divider', 'marginTop'], Number(e.target.value))} className="mt-1 h-9 text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Bottom spacing (px)</Label>
                      <Input type="number" min={0} max={80} value={ns.divider.marginBottom || 24} onChange={(e) => updateState(['newsletter', 'divider', 'marginBottom'], Number(e.target.value))} className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
      case 7:
      default:
        return (
          <Card className="p-3 sm:p-5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4 pb-2 sm:pb-3 border-b">Email Footer</h5>
            <div className="space-y-2 sm:space-y-3">
              <Accordion title="Colors & Background" defaultOpen>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <ColorPicker label="Background" value={ns.footer.bgColor} onChange={(val) => updateState(['newsletter', 'footer', 'bgColor'], val)} />
                    <ColorPicker label="Text color" value={ns.footer.textColor} onChange={(val) => updateState(['newsletter', 'footer', 'textColor'], val)} />
                  </div>
                </div>
              </Accordion>

              <Accordion title="Social Links" badge={<Share2 className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="newsFooterSocial" checked={ns.footer.showSocial || false} onChange={(e) => updateState(['newsletter', 'footer', 'showSocial'], e.target.checked)} />
                    <Label htmlFor="newsFooterSocial" className="text-xs sm:text-sm">Show social media icons</Label>
                  </div>
                  {ns.footer.showSocial && (
                    <div className="space-y-2">
                      <div>
                        <Label className="text-xs sm:text-sm">Twitter/X URL</Label>
                        <Input value={ns.footer.socialTwitter || ''} onChange={(e) => updateState(['newsletter', 'footer', 'socialTwitter'], e.target.value)} placeholder="https://twitter.com/..." className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Facebook URL</Label>
                        <Input value={ns.footer.socialFacebook || ''} onChange={(e) => updateState(['newsletter', 'footer', 'socialFacebook'], e.target.value)} placeholder="https://facebook.com/..." className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">LinkedIn URL</Label>
                        <Input value={ns.footer.socialLinkedin || ''} onChange={(e) => updateState(['newsletter', 'footer', 'socialLinkedin'], e.target.value)} placeholder="https://linkedin.com/..." className="mt-1 h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Instagram URL</Label>
                        <Input value={ns.footer.socialInstagram || ''} onChange={(e) => updateState(['newsletter', 'footer', 'socialInstagram'], e.target.value)} placeholder="https://instagram.com/..." className="mt-1 h-9 text-sm" />
                      </div>
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Company Info & Text">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Company name</Label>
                    <Input value={ns.footer.companyName || ''} onChange={(e) => updateState(['newsletter', 'footer', 'companyName'], e.target.value)} placeholder="Your Company Inc." className="mt-1 h-9 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Address</Label>
                    <Input value={ns.footer.address || ''} onChange={(e) => updateState(['newsletter', 'footer', 'address'], e.target.value)} placeholder="123 Main St, City, State 12345" className="mt-1 h-9 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Additional footer text</Label>
                    <textarea
                      className="mt-1 flex min-h-[80px] w-full rounded-md border border-input bg-background px-2 sm:px-3 py-2 text-xs sm:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={ns.footer.text}
                      onChange={(e) => updateState(['newsletter', 'footer', 'text'], e.target.value)}
                      placeholder="Additional footer text, disclaimers..."
                    />
                  </div>
                </div>
              </Accordion>

              <Accordion title="Compliance & Unsubscribe" badge={<Shield className="h-3 w-3" />}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox id="showUnsubscribe" checked={ns.footer.showUnsubscribe !== false} onChange={(e) => updateState(['newsletter', 'footer', 'showUnsubscribe'], e.target.checked)} />
                    <Label htmlFor="showUnsubscribe" className="text-xs sm:text-sm">Show unsubscribe link (required by law)</Label>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Unsubscribe link text</Label>
                    <Input value={ns.footer.unsubscribeText || 'Unsubscribe'} onChange={(e) => updateState(['newsletter', 'footer', 'unsubscribeText'], e.target.value)} className="mt-1 h-9 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Unsubscribe URL</Label>
                    <Input value={ns.footer.unsubscribeUrl || ''} onChange={(e) => updateState(['newsletter', 'footer', 'unsubscribeUrl'], e.target.value)} placeholder="{{unsubscribe_url}} or https://..." className="mt-1 h-9 text-sm" />
                    <p className="text-[10px] text-muted-foreground mt-1">Use your ESP merge tag like {'{{unsubscribe_url}}'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="showManagePrefs" checked={ns.footer.showManagePrefs || false} onChange={(e) => updateState(['newsletter', 'footer', 'showManagePrefs'], e.target.checked)} />
                    <Label htmlFor="showManagePrefs" className="text-xs sm:text-sm">Show "Manage Preferences" link</Label>
                  </div>
                  {ns.footer.showManagePrefs && (
                    <div>
                      <Label className="text-xs sm:text-sm">Manage preferences URL</Label>
                      <Input value={ns.footer.managePrefsUrl || ''} onChange={(e) => updateState(['newsletter', 'footer', 'managePrefsUrl'], e.target.value)} placeholder="{{preferences_url}}" className="mt-1 h-9 text-sm" />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Checkbox id="showWhyReceived" checked={ns.footer.showWhyReceived || false} onChange={(e) => updateState(['newsletter', 'footer', 'showWhyReceived'], e.target.checked)} />
                    <Label htmlFor="showWhyReceived" className="text-xs sm:text-sm">Explain why recipient received email</Label>
                  </div>
                  {ns.footer.showWhyReceived && (
                    <div>
                      <Label className="text-xs sm:text-sm">Reason text</Label>
                      <Input value={ns.footer.whyReceivedText || 'You received this email because you subscribed to our newsletter.'} onChange={(e) => updateState(['newsletter', 'footer', 'whyReceivedText'], e.target.value)} className="mt-1 h-9 text-sm" />
                    </div>
                  )}
                </div>
              </Accordion>

              <Accordion title="Layout & Spacing">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <Label className="text-xs sm:text-sm">Alignment</Label>
                      <Select value={ns.footer.align} onChange={(e) => updateState(['newsletter', 'footer', 'align'], e.target.value)} className="mt-1 h-9 text-sm">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Vertical padding (px)</Label>
                      <Input type="number" min={12} max={140} value={ns.footer.paddingY} onChange={(e) => updateState(['newsletter', 'footer', 'paddingY'], Number(e.target.value) || 20)} className="mt-1 h-9 text-sm" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Font size</Label>
                    <Select value={ns.footer.fontSize || 'sm'} onChange={(e) => updateState(['newsletter', 'footer', 'fontSize'], e.target.value)} className="mt-1 h-9 text-sm">
                      <option value="xs">Extra small (10px)</option>
                      <option value="sm">Small (12px)</option>
                      <option value="md">Medium (14px)</option>
                    </Select>
                  </div>
                </div>
              </Accordion>
            </div>
          </Card>
        )
    }
  }, [currentStep, state, updateState, handleNewsAbstractPaste])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 sm:h-16 items-center justify-between px-2 sm:px-4 gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <h1 className="text-base sm:text-xl font-semibold truncate">UI Builder</h1>
            <BuilderToggle builder={builder} onChange={setBuilder} />
          </div>
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {/* Save Status */}
            <Tooltip content={saveStatus === 'saved' ? 'All changes saved' : saveStatus === 'saving' ? 'Saving...' : 'Save error'}>
              <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${saveStatus === 'saved' ? 'text-green-600' : saveStatus === 'saving' ? 'text-yellow-600' : 'text-red-600'}`}>
                {saveStatus === 'saved' ? <Cloud className="h-3.5 w-3.5" /> : saveStatus === 'saving' ? <Save className="h-3.5 w-3.5 animate-pulse" /> : <CloudOff className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving' : 'Error'}</span>
              </div>
            </Tooltip>

            {/* Undo/Redo */}
            <div className="hidden sm:flex items-center gap-1 border-r border-input pr-2 mr-1">
              <Tooltip content="Undo (Ctrl+Z)">
                <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} className="h-8 w-8">
                  <Undo2 className="h-4 w-4" />
                </Button>
              </Tooltip>
              <Tooltip content="Redo (Ctrl+Shift+Z)">
                <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} className="h-8 w-8">
                  <Redo2 className="h-4 w-4" />
                </Button>
              </Tooltip>
            </div>

            {/* Templates */}
            <Tooltip content="Templates">
              <Button variant="outline" size="sm" onClick={() => setShowTemplates(true)} className="h-8 sm:h-10 px-2 sm:px-3">
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline ml-1">Templates</span>
              </Button>
            </Tooltip>

            {/* Keyboard Shortcuts */}
            <Tooltip content="Keyboard shortcuts">
              <Button variant="ghost" size="icon" onClick={() => setShowShortcuts(true)} className="hidden sm:flex h-8 w-8">
                <Keyboard className="h-4 w-4" />
              </Button>
            </Tooltip>

            {/* Reset */}
            <Button variant="outline" size="sm" onClick={reset} className="h-8 sm:h-10 px-2 sm:px-4">
              <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline ml-1">Reset</span>
            </Button>

            {/* Export */}
            <HtmlExporter state={state} onToast={handleToast} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-2 sm:p-4">
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-4">
          {/* Editor Panel */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <Card className="p-3 sm:p-4">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold truncate">
                    {builder === 'landing' ? 'Landing Builder' : 'Newsletter Builder'}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">Edit sections step-by-step</p>
                </div>
                <Badge variant="default">Step {currentStep}/{totalSteps}</Badge>
              </div>

              {/* Progress Bar */}
              <Progress value={currentStep} max={totalSteps} className="mb-3" />

              {/* Step Navigation */}
              <div className="flex items-center gap-2 mb-3">
                <Button variant="outline" size="sm" onClick={goToPrevStep} disabled={currentStep === 1} className="h-8 px-2">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <SectionStepper
                  steps={builder === 'landing' ? landingSteps : newsletterSteps}
                  activeStep={currentStep}
                  maxAllowedStep={unlocked[builder] + 1}
                  onSelect={setStep}
                />
                <Button variant="outline" size="sm" onClick={goToNextStep} disabled={currentStep === totalSteps} className="h-8 px-2">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-3 sm:mt-4">
                {builder === 'landing' ? landingEditor : newsletterEditor}
              </div>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <Card className="p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 sm:mb-4">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold">Live Preview</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">Auto-saved • Color-proofed</p>
                </div>
                <PreviewControls
                  previewMode={previewMode}
                  onPreviewModeChange={setPreviewMode}
                  zoom={zoom}
                  onZoomChange={setZoom}
                  onResetZoom={() => setZoom(100)}
                />
              </div>

              {/* Preview Container */}
              <div className="bg-muted/30 rounded-lg p-2 sm:p-4 overflow-auto">
                <div
                  className="mx-auto transition-all duration-300 origin-top"
                  style={{
                    width: getPreviewWidth(previewMode),
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: 'top center',
                  }}
                >
                  {builder === 'landing' ? (
                    <LandingPageRenderer state={state} />
                  ) : (
                    <NewsletterRenderer state={state.newsletter} />
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Modals */}
      {showTemplates && (
        <TemplateSelector
          templates={builder === 'landing' ? landingTemplates : newsletterTemplates}
          onSelect={handleApplyTemplate}
          onClose={() => setShowTemplates(false)}
        />
      )}

      {showShortcuts && (
        <KeyboardShortcutsHelp onClose={() => setShowShortcuts(false)} />
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  )
}

export default App
