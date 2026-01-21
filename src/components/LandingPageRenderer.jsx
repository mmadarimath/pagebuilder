import PropTypes from 'prop-types'
import { useMemo, useState } from 'react'
import { autoTextColor } from '../utils/color'

const defaultCountries = ['United States', 'Canada', 'United Kingdom', 'Germany', 'Australia']

const LandingPageRenderer = ({ state }) => {
    const { layout, navbar, hero, heroButton, content, form, footer, seo, analytics, accessibility } = state
    const containerStyle = layout.fluid
        ? { width: '100%', paddingLeft: '24px', paddingRight: '24px' }
        : { maxWidth: '1200px', margin: '0 auto', paddingLeft: '24px', paddingRight: '24px' }

    const textOnNavbar = autoTextColor(navbar.bgColor)
    
    // Hero background handling with gradient support
    const getHeroBackground = () => {
        if (hero.type === 'image' && hero.bgImage) {
            return {
                backgroundImage: hero.bgOverlay?.enabled 
                    ? `linear-gradient(${hero.bgOverlay.color || 'rgba(0,0,0,0.5)'}, ${hero.bgOverlay.color || 'rgba(0,0,0,0.5)'}), url(${hero.bgImage})`
                    : `url(${hero.bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }
        }
        if (hero.bgGradient?.enabled) {
            return {
                background: `linear-gradient(${hero.bgGradient.direction || '135deg'}, ${hero.bgGradient.from || hero.bgColor}, ${hero.bgGradient.to || '#ffffff'})`,
            }
        }
        return { background: hero.bgColor }
    }
    
    const heroTextColor = hero.titleColor || (hero.type === 'color' && !hero.bgGradient?.enabled ? autoTextColor(hero.bgColor) : '#ffffff')
    const heroButtonTextColor = heroButton.textColor || autoTextColor(heroButton.bgColor)
    const formButtonTextColor = form.button.textColor || autoTextColor(form.button.bgColor)
    const stackInputs = form.stackInputs !== false
    const panelBgType = form.panelBgType || 'color'
    const panelBgColor = form.panelBgColor || '#ffffff'
    const hasPanelImage = panelBgType === 'image' && Boolean(form.panelBgImage)
    const panelTextColor = form.panelTextColor || (hasPanelImage ? '#ffffff' : autoTextColor(panelBgColor))
    const panelStyle = {
        background: hasPanelImage ? undefined : panelBgColor,
        backgroundImage: hasPanelImage ? `url(${form.panelBgImage})` : undefined,
        backgroundSize: hasPanelImage ? 'cover' : undefined,
        backgroundPosition: hasPanelImage ? 'center' : undefined,
        color: panelTextColor,
        padding: form.panelPadding ?? 24,
        marginTop: form.panelMargin ?? 0,
        marginBottom: form.panelMargin ?? 0,
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    }

    // Hero title size mapping
    const titleSizeMap = {
        sm: '32px',
        md: '40px',
        lg: '48px',
        xl: '56px',
        '2xl': '64px',
    }
    const heroTitleSize = titleSizeMap[hero.titleSize] || titleSizeMap.lg

    const [countrySelection, setCountrySelection] = useState({})

    const parseLines = (text = '') => text.split(/\n/).map((l) => l.trim()).filter(Boolean)
    const customFields = (form.customQuestions || []).map((q) => {
        const options = parseLines(q.optionsText || '').length ? parseLines(q.optionsText || '') : q.type === 'country' ? defaultCountries : []
        return {
            id: `custom-${q.id}`,
            type: q.type === 'country' ? 'country' : q.type === 'checkboxGroup' ? 'checkboxGroup' : 'select',
            label: q.label || 'Custom question',
            options,
            showLabel: true,
            name: q.label ? q.label.toLowerCase().replace(/\s+/g, '') : `custom-${q.id}`,
        }
    })

    const baseFields = [...form.fields, ...customFields]

    const primaryCountryField = baseFields.find((f) => f.type === 'country')
    const stateFields = baseFields.filter((f) => f.type === 'state')
    const shouldAutoState = primaryCountryField && stateFields.length === 0
    const autoStateField = shouldAutoState
        ? {
            id: 'auto-state',
            type: 'state',
            label: 'State / Province',
            showLabel: true,
            dependsOn: primaryCountryField.id,
            stateMap: {
                'United States': ['California', 'New York', 'Texas', 'Florida'],
                Canada: ['Ontario', 'Quebec', 'British Columbia'],
                'United Kingdom': ['England', 'Scotland', 'Wales'],
            },
        }
        : null
    const formFields = autoStateField ? [...baseFields, autoStateField] : baseFields
    const inputFields = formFields.filter((f) => f.type !== 'checkbox' && f.type !== 'optIn' && f.type !== 'checkboxGroup')
    const bottomFields = formFields.filter((f) => f.type === 'checkbox' || f.type === 'optIn' || f.type === 'checkboxGroup')

    const buttonWidthStyle = (width) => {
        if (width === 'lg') return { minWidth: '220px' }
        if (width === 'sm') return { minWidth: '140px' }
        return { minWidth: '180px' }
    }

    const fieldName = (field) => field.name || field.id
    const linkifyLegalText = (text = '') => {
        const tokens = {
            __PRIVACY_POLICY__: '<a href="#privacy" style="color:inherit;text-decoration:underline;">Privacy Policy</a>',
            __TERMS_OF_SERVICE__: '<a href="#terms" style="color:inherit;text-decoration:underline;">Terms of Service</a>',
            __TERMS_AND_CONDITIONS__: '<a href="#terms" style="color:inherit;text-decoration:underline;">Terms and Conditions</a>',
            __TERMS__: '<a href="#terms" style="color:inherit;text-decoration:underline;">Terms</a>',
        }
        return (text || '')
            .replace(/terms and conditions/gi, '__TERMS_AND_CONDITIONS__')
            .replace(/terms of service/gi, '__TERMS_OF_SERVICE__')
            .replace(/privacy policy/gi, '__PRIVACY_POLICY__')
            .replace(/\bterms\b/gi, '__TERMS__')
            .replace(/__TERMS_AND_CONDITIONS__|__TERMS_OF_SERVICE__|__PRIVACY_POLICY__|__TERMS__/g, (match) => tokens[match] || match)
    }

    const thumb = content.thumbnail ? (
        <img src={content.thumbnail} alt="Thumbnail" style={{ maxWidth: '100%', borderRadius: '12px', marginBottom: '16px' }} />
    ) : null

    const thumbBlock = content.thumbPosition === 'above'
        ? (
            <>
                {thumb}
                <div dangerouslySetInnerHTML={{ __html: content.abstract }} style={{ lineHeight: 1.7 }} />
            </>
        )
        : (
            <>
                <div dangerouslySetInnerHTML={{ __html: content.abstract }} style={{ lineHeight: 1.7 }} />
                {thumb}
            </>
        )

    const alignText = (align) => align === 'center' ? 'center' : align === 'end' ? 'right' : 'left'
    const alignFlex = (align) => align === 'center' ? 'center' : align === 'end' ? 'flex-end' : 'flex-start'

    const currentYear = new Date().getFullYear()
    const brandName = footer.brandName || 'Brand'
    const brandUrl = footer.brandUrl || '#'
    const showCopyright = footer.showCopyright !== false
    const serviceProvider = footer.serviceProvider || ''
    const serviceProviderUrl = footer.serviceProviderUrl || '#'
    const navJustify = navbar.align === 'center' ? 'center' : navbar.align === 'end' ? 'flex-end' : 'flex-start'
    const hasSecondary = Boolean(navbar.secondaryLogo)

    const inputStyle = {
        width: '100%',
        padding: '12px 16px',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        fontSize: '14px',
        background: '#ffffff',
        color: '#1a1a1a',
        outline: 'none',
        boxSizing: 'border-box',
    }

    const checkboxStyle = {
        width: '18px',
        height: '18px',
        marginRight: '10px',
        accentColor: form.button.bgColor,
    }

    // Social link icons (simple text-based for preview)
    const socialIcons = {
        twitter: '𝕏',
        facebook: 'f',
        linkedin: 'in',
        instagram: '📷',
        youtube: '▶',
    }

    return (
        <div className="preview-frame" style={{ background: '#ffffff', color: '#1a1a1a', fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}>
            {/* Announcement Bar */}
            {navbar.showAnnouncement && navbar.announcementText && (
                <div style={{
                    background: navbar.announcementBgColor || '#3b82f6',
                    color: navbar.announcementTextColor || '#ffffff',
                    textAlign: 'center',
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                }}>
                    {navbar.announcementText}
                    {navbar.announcementLink && (
                        <a href={navbar.announcementLink} style={{ color: 'inherit', marginLeft: '8px', textDecoration: 'underline' }}>
                            Learn more →
                        </a>
                    )}
                </div>
            )}

            {/* Navbar */}
            <header style={{ 
                background: navbar.bgColor, 
                color: textOnNavbar,
                position: navbar.sticky ? 'sticky' : 'relative',
                top: 0,
                zIndex: 100,
            }}>
                <div style={{ ...containerStyle, display: 'flex', alignItems: 'center', justifyContent: hasSecondary ? 'space-between' : navJustify, gap: '16px', padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                        {navbar.link ? (
                            <a href={navbar.link} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                                {navbar.logo ? <img src={navbar.logo} alt="Logo" style={{ height: 40 }} /> : <span style={{ fontWeight: 600 }}>Brand</span>}
                            </a>
                        ) : (
                            navbar.logo ? <img src={navbar.logo} alt="Logo" style={{ height: 40 }} /> : <span style={{ fontWeight: 600 }}>Brand</span>
                        )}
                        {/* Navigation Links */}
                        {navbar.navLinks && navbar.navLinks.length > 0 && (
                            <nav style={{ display: 'flex', gap: '24px' }}>
                                {navbar.navLinks.map((link, idx) => (
                                    <a 
                                        key={idx} 
                                        href={link.url || '#'} 
                                        style={{ 
                                            color: textOnNavbar, 
                                            textDecoration: 'none', 
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            opacity: 0.9,
                                        }}
                                    >
                                        {link.label}
                                    </a>
                                ))}
                            </nav>
                        )}
                    </div>
                    {navbar.secondaryLogo && <div><img src={navbar.secondaryLogo} alt="Secondary logo" style={{ height: 36 }} /></div>}
                </div>
            </header>

            {/* Hero Section */}
            <section
                style={{
                    ...getHeroBackground(),
                    color: heroTextColor,
                    paddingTop: hero.paddingY,
                    paddingBottom: hero.paddingY,
                    position: 'relative',
                }}
            >
                {/* Video Background (if enabled) */}
                {hero.bgVideo && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', zIndex: 0 }}>
                        <div style={{ 
                            position: 'absolute', 
                            top: '50%', 
                            left: '50%', 
                            transform: 'translate(-50%, -50%)',
                            minWidth: '100%',
                            minHeight: '100%',
                            background: 'rgba(0,0,0,0.4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                            color: '#ffffff',
                        }}>
                            🎬 Video: {hero.bgVideo}
                        </div>
                    </div>
                )}
                <div style={{ ...containerStyle, position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: heroTitleSize, fontWeight: 700, marginBottom: '16px', lineHeight: 1.2, textAlign: alignText(hero.titleAlign) }}>{hero.title}</h1>
                    {hero.showSubtitle && hero.subtitle && (
                        <p style={{ fontSize: '20px', color: heroTextColor, opacity: 0.9, marginBottom: '24px', maxWidth: '600px', margin: hero.subtitleAlign === 'center' ? '0 auto 24px' : '0 0 24px', textAlign: alignText(hero.subtitleAlign) }}>{hero.subtitle}</p>
                    )}
                    {hero.showButton && (
                        <div style={{ display: 'flex', justifyContent: alignFlex(heroButton.align), marginBottom: hero.showTrustBadge ? '24px' : 0 }}>
                            <a 
                                href={heroButton.link || '#'}
                                style={{
                                    background: heroButton.bgColor,
                                    color: heroButtonTextColor,
                                    padding: '14px 32px',
                                    border: 'none',
                                    borderRadius: heroButton.style === 'rounded' ? '999px' : heroButton.style === 'square' ? '0' : '8px',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                    textDecoration: 'none',
                                    display: 'inline-block',
                                    ...buttonWidthStyle(heroButton.width)
                                }}
                            >
                                {heroButton.text}
                            </a>
                        </div>
                    )}
                    {/* Trust Badge */}
                    {hero.showTrustBadge && (
                        <div style={{ display: 'flex', justifyContent: alignFlex(heroButton.align || 'center'), gap: '16px', opacity: 0.9, fontSize: '13px' }}>
                            <span>✓ Trusted by 10,000+ customers</span>
                            <span>⭐ 4.9/5 rating</span>
                            <span>🔒 Secure checkout</span>
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            {content.showFeatures && content.features && content.features.length > 0 && (
                <section style={{ background: '#f9fafb', paddingTop: '48px', paddingBottom: '48px' }}>
                    <div style={containerStyle}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '32px' }}>
                            {content.features.map((feature, idx) => (
                                <div key={idx} style={{ textAlign: 'center', padding: '24px' }}>
                                    <div style={{ fontSize: '32px', marginBottom: '12px' }}>{feature.icon || '✨'}</div>
                                    <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>{feature.title || 'Feature'}</h3>
                                    <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.6 }}>{feature.description || 'Feature description'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Testimonials Section */}
            {content.showTestimonials && content.testimonials && content.testimonials.length > 0 && (
                <section style={{ background: '#ffffff', paddingTop: '48px', paddingBottom: '48px' }}>
                    <div style={containerStyle}>
                        <h2 style={{ textAlign: 'center', fontSize: '28px', fontWeight: 700, marginBottom: '32px' }}>What Our Customers Say</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                            {content.testimonials.map((testimonial, idx) => (
                                <div key={idx} style={{ background: '#f9fafb', padding: '24px', borderRadius: '12px' }}>
                                    <div style={{ fontSize: '16px', fontStyle: 'italic', marginBottom: '16px', lineHeight: 1.6 }}>
                                        &ldquo;{testimonial.quote || 'Great product!'}&rdquo;
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                                            {(testimonial.name || 'A')[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '14px' }}>{testimonial.name || 'Anonymous'}</div>
                                            {testimonial.role && <div style={{ fontSize: '12px', color: '#6b7280' }}>{testimonial.role}</div>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Social Proof Bar */}
            {content.showSocialProof && (
                <section style={{ background: '#1f2937', color: '#ffffff', padding: '16px 0' }}>
                    <div style={{ ...containerStyle, display: 'flex', justifyContent: 'center', gap: '48px', flexWrap: 'wrap' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 700 }}>10,000+</div>
                            <div style={{ fontSize: '12px', opacity: 0.8 }}>Happy Customers</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 700 }}>4.9/5</div>
                            <div style={{ fontSize: '12px', opacity: 0.8 }}>Average Rating</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 700 }}>50+</div>
                            <div style={{ fontSize: '12px', opacity: 0.8 }}>Countries</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 700 }}>24/7</div>
                            <div style={{ fontSize: '12px', opacity: 0.8 }}>Support</div>
                        </div>
                    </div>
                </section>
            )}

            {/* Main Content */}
            <main style={{ ...containerStyle, paddingTop: content.paddingY, paddingBottom: content.paddingY }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'start' }}>
                    {/* Content Column */}
                    <div style={{ textAlign: alignText(content.align) }}>{thumbBlock}</div>

                    {/* Form Column */}
                    <div>
                        <div style={panelStyle}>
                            <h4 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px', textAlign: alignText(form.titleAlign), color: panelTextColor }}>{form.title}</h4>
                            <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} action={form.redirectUrl || '#'} method="POST">
                                <div style={{ display: 'grid', gridTemplateColumns: stackInputs ? 'repeat(auto-fit, minmax(200px, 1fr))' : '1fr', gap: '12px' }}>
                                    {inputFields.map((field) => {
                                        const showLabel = field.showLabel !== false

                                        if (field.type === 'select' || field.type === 'country') {
                                            return (
                                                <div key={field.id}>
                                                    {showLabel && <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px', color: panelTextColor }}>{field.label}</label>}
                                                    <select
                                                        style={inputStyle}
                                                        name={fieldName(field)}
                                                        onChange={(e) => setCountrySelection((prev) => ({ ...prev, [field.id]: e.target.value }))}
                                                        value={countrySelection[field.id] || ''}
                                                    >
                                                        <option value="">Select...</option>
                                                        {((field.options && field.options.length) ? field.options : field.type === 'country' ? defaultCountries : []).map((opt) => (
                                                            <option key={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )
                                        }

                                        if (field.type === 'state') {
                                            const depends = field.dependsOn
                                            const selectedCountry = depends ? countrySelection[depends] : undefined
                                            const states = selectedCountry ? (field.stateMap?.[selectedCountry] || []) : []
                                            const disabled = !selectedCountry
                                            return (
                                                <div key={field.id}>
                                                    {showLabel && <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px', color: panelTextColor }}>{field.label}</label>}
                                                    <select style={{ ...inputStyle, opacity: disabled ? 0.6 : 1 }} name={fieldName(field)} disabled={disabled}>
                                                        <option value="">{disabled ? 'Select country first' : 'Select state/province'}</option>
                                                        {states.map((st) => <option key={st}>{st}</option>)}
                                                    </select>
                                                </div>
                                            )
                                        }

                                        if (field.type === 'checkboxGroup') {
                                            const items = (field.options || []).length ? field.options : ['Option 1', 'Option 2']
                                            return (
                                                <div key={field.id}>
                                                    {showLabel && <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px', color: panelTextColor }}>{field.label}</label>}
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        {items.map((opt) => (
                                                            <label key={`${field.id}-${opt}`} style={{ display: 'flex', alignItems: 'center', fontSize: '14px', cursor: 'pointer' }}>
                                                                <input type="checkbox" name={`${fieldName(field)}[]`} style={checkboxStyle} />
                                                                {opt}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            )
                                        }

                                        return (
                                            <div key={field.id}>
                                                {showLabel && <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px', color: panelTextColor }}>{field.label}</label>}
                                                <input style={inputStyle} type={field.type} name={fieldName(field)} placeholder={field.placeholder} />
                                            </div>
                                        )
                                    })}
                                </div>

                                {bottomFields.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {bottomFields.map((field) => {
                                            const showLabel = field.showLabel !== false
                                            if (field.type === 'checkboxGroup') {
                                                const items = (field.options || []).length ? field.options : ['Option 1', 'Option 2']
                                                return (
                                                    <div key={field.id}>
                                                        {showLabel && <div style={{ fontWeight: 500, marginBottom: '8px', fontSize: '14px' }}>{field.label}</div>}
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                            {items.map((opt) => (
                                                                <label key={`${field.id}-${opt}`} style={{ display: 'flex', alignItems: 'center', fontSize: '14px', cursor: 'pointer' }}>
                                                                    <input type="checkbox" name={`${fieldName(field)}[]`} style={checkboxStyle} />
                                                                    {opt}
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )
                                            }

                                            if (field.type === 'optIn') {
                                                return (
                                                    <label key={field.id} style={{ display: 'flex', alignItems: 'flex-start', fontSize: '13px', cursor: 'pointer', lineHeight: 1.5 }}>
                                                        <input type="checkbox" name={fieldName(field)} style={{ ...checkboxStyle, marginTop: '2px' }} />
                                                        {showLabel && <span dangerouslySetInnerHTML={{ __html: linkifyLegalText(field.label) }} />}
                                                    </label>
                                                )
                                            }

                                            return (
                                                <label key={field.id} style={{ display: 'flex', alignItems: 'center', fontSize: '14px', cursor: 'pointer' }}>
                                                    <input type="checkbox" name={fieldName(field)} style={checkboxStyle} />
                                                    {showLabel && field.label}
                                                </label>
                                            )
                                        })}
                                    </div>
                                )}

                                {/* Privacy Notice */}
                                {form.showPrivacyNotice && (
                                    <p style={{ fontSize: '11px', color: panelTextColor, opacity: 0.7, lineHeight: 1.5 }}>
                                        By submitting this form, you agree to our <a href="#privacy" style={{ color: 'inherit', textDecoration: 'underline' }}>Privacy Policy</a> and <a href="#terms" style={{ color: 'inherit', textDecoration: 'underline' }}>Terms of Service</a>.
                                    </p>
                                )}

                                <div style={{ display: 'flex', justifyContent: alignFlex(form.button.align) }}>
                                    <button
                                        type="submit"
                                        name={form.button.name || 'submit'}
                                        value={form.button.value || 'Download Now'}
                                        style={{
                                            background: form.button.bgColor,
                                            color: formButtonTextColor,
                                            padding: '14px 28px',
                                            border: 'none',
                                            borderRadius: '8px',
                                            fontSize: '16px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            textAlign: 'center',
                                            ...buttonWidthStyle(form.button.width)
                                        }}>
                                        {form.button.text}
                                    </button>
                                </div>

                                {/* Success Message Preview */}
                                {form.successMessage && (
                                    <p style={{ fontSize: '11px', color: '#22c55e', textAlign: 'center', marginTop: '8px' }}>
                                        ✓ On success: &quot;{form.successMessage}&quot;
                                    </p>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer style={{
                background: footer.bgColor,
                color: footer.textColor || autoTextColor(footer.bgColor),
                paddingTop: footer.paddingY,
                paddingBottom: footer.paddingY,
                textAlign: alignText(footer.align),
            }}>
                <div style={containerStyle}>
                    {/* Social Links */}
                    {footer.showSocialLinks && footer.socialLinks && footer.socialLinks.length > 0 && (
                        <div style={{ display: 'flex', justifyContent: alignFlex(footer.align), gap: '16px', marginBottom: '16px' }}>
                            {footer.socialLinks.map((link, idx) => (
                                <a 
                                    key={idx} 
                                    href={link.url || '#'} 
                                    style={{ 
                                        color: 'inherit', 
                                        textDecoration: 'none',
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        background: 'rgba(255,255,255,0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '14px',
                                    }}
                                    title={link.platform}
                                >
                                    {socialIcons[link.platform] || link.platform?.[0]?.toUpperCase() || '?'}
                                </a>
                            ))}
                        </div>
                    )}

                    {/* Legal Links */}
                    {footer.legalLinks && footer.legalLinks.length > 0 && (
                        <div style={{ display: 'flex', justifyContent: alignFlex(footer.align), gap: '24px', marginBottom: '16px', fontSize: '13px' }}>
                            {footer.legalLinks.map((link, idx) => (
                                <a key={idx} href={link.url || '#'} style={{ color: 'inherit', textDecoration: 'underline', opacity: 0.8 }}>
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    )}

                    {/* Copyright */}
                    <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <span>
                            {showCopyright && `© ${currentYear} `}
                            <a href={brandUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{brandName}</a>
                            . All rights reserved.
                        </span>
                        {serviceProvider && (
                            <span>
                                Services rendered by: <a href={serviceProviderUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{serviceProvider}</a>
                            </span>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    )
}

LandingPageRenderer.propTypes = {
    state: PropTypes.object.isRequired,
}

export default LandingPageRenderer
