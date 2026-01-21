import PropTypes from 'prop-types'
import { autoTextColor } from '../utils/color'

const NewsletterRenderer = ({ state }) => {
    const { 
        navbar, hero, heroButton, thumbnail, abstract, button, divider, footer, 
        abstractAlign = 'start', abstractPaddingY = 24,
        preheader = '', showViewOnline = false, viewOnlineText = 'View in browser',
        showPullQuote = false, pullQuote = '', pullQuoteBg = '#f3f4f6', pullQuoteBorder = '#3b82f6',
        abstractLineHeight = '1.6'
    } = state
    const navbarText = autoTextColor(navbar.bgColor)
    
    // Hero background with gradient support
    const getHeroBackground = () => {
        if (hero.type === 'image' && hero.bgImage) {
            return {
                backgroundImage: `url(${hero.bgImage})`,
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
    
    const heroText = hero.titleColor || (hero.type === 'color' && !hero.bgGradient?.enabled ? autoTextColor(hero.bgColor) : '#ffffff')
    const buttonText = button.textColor || autoTextColor(button.bgColor)
    const heroButtonText = heroButton?.textColor || autoTextColor(heroButton?.bgColor || '#ffffff')
    const thumbWidth = thumbnail.mode === 'small' ? '380px' : thumbnail.mode === 'medium' ? '530px' : '680px'
    const navJustify = navbar.align === 'center' ? 'center' : navbar.align === 'end' ? 'right' : 'left'
    const navFlex = navbar.align === 'center' ? 'center' : navbar.align === 'end' ? 'flex-end' : 'flex-start'
    const hasSecondary = Boolean(navbar.secondaryLogo)
    const hasHeroImage = hero.showImage && hero.heroImage

    // Thumbnail border radius mapping
    const thumbBorderRadius = {
        none: '0',
        sm: '4px',
        md: '8px',
        lg: '16px',
    }

    // Button border radius mapping
    const btnBorderRadius = {
        none: '0',
        sm: '4px',
        md: '8px',
        lg: '16px',
        full: '999px',
    }

    // Divider style mapping
    const getDividerStyle = () => {
        if (divider.style === 'spacer') return { height: `${(divider.marginTop || 24) + (divider.marginBottom || 24)}px` }
        return {
            borderBottom: `${divider.thickness}px ${divider.style || 'solid'} ${divider.color}`,
            width: `${divider.width || 100}%`,
            margin: '0 auto',
        }
    }

    const getButtonWidthStyle = (btn) => {
        if (btn?.width === 'full') return { width: '100%' }
        if (btn?.width === 'lg') return { minWidth: '220px' }
        if (btn?.width === 'sm') return { minWidth: '140px' }
        return { minWidth: '180px' }
    }

    const getTextAlign = (align) => align === 'center' ? 'center' : align === 'end' ? 'right' : 'left'

    // Build button URL with UTM parameters
    const getButtonUrl = (btn) => {
        if (!btn?.link) return '#'
        if (!btn?.enableTracking) return btn.link
        const url = new URL(btn.link, 'https://example.com')
        if (btn.utmSource) url.searchParams.set('utm_source', btn.utmSource)
        if (btn.utmMedium) url.searchParams.set('utm_medium', btn.utmMedium)
        if (btn.utmCampaign) url.searchParams.set('utm_campaign', btn.utmCampaign)
        return url.toString().replace('https://example.com', btn.link.startsWith('http') ? '' : '')
    }

    // Calculate countdown (static display for email)
    const renderCountdown = () => {
        if (!hero.showCountdown || !hero.countdownDate) return null
        const targetDate = new Date(hero.countdownDate)
        const now = new Date()
        const diff = targetDate - now
        if (diff <= 0) return <div style={{ fontSize: '14px', opacity: 0.9 }}>Offer has ended</div>
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        
        return (
            <div style={{ marginTop: '16px', textAlign: getTextAlign(hero.titleAlign) }}>
                <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>{hero.countdownLabel || 'Offer ends in:'}</div>
                <div style={{ display: 'inline-flex', gap: '12px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 12px', borderRadius: '4px', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{days}</div>
                        <div style={{ fontSize: '10px', opacity: 0.8 }}>DAYS</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 12px', borderRadius: '4px', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{hours}</div>
                        <div style={{ fontSize: '10px', opacity: 0.8 }}>HRS</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 12px', borderRadius: '4px', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{mins}</div>
                        <div style={{ fontSize: '10px', opacity: 0.8 }}>MIN</div>
                    </div>
                </div>
            </div>
        )
    }

    const renderHeroContent = () => (
        <>
            <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 700, textAlign: getTextAlign(hero.titleAlign) }}>{hero.title}</h2>
            {hero.showSubtitle && hero.subtitle && (
                <p style={{ margin: '12px 0 0 0', fontSize: '16px', opacity: 0.9, textAlign: getTextAlign(hero.subtitleAlign) }}>{hero.subtitle}</p>
            )}
            {hero.showButton && heroButton && (
                <div style={{ marginTop: '16px', textAlign: getTextAlign(hero.buttonAlign) }}>
                    <a
                        href={heroButton.link || '#'}
                        style={{
                            display: 'inline-block',
                            padding: '12px 24px',
                            borderRadius: 8,
                            background: heroButton.bgColor || '#ffffff',
                            color: heroButtonText,
                            fontWeight: 600,
                            textDecoration: 'none',
                            textAlign: 'center',
                            ...getButtonWidthStyle(heroButton),
                        }}
                    >
                        {heroButton.text || 'Learn More'}
                    </a>
                </div>
            )}
            {renderCountdown()}
        </>
    )

    // Social icons for footer
    const socialIcons = {
        twitter: '𝕏',
        facebook: 'f',
        linkedin: 'in',
        instagram: '📷',
    }

    return (
        <div className="preview-frame" style={{ padding: '16px' }}>
            <div style={{ textAlign: 'center', marginBottom: '8px', fontSize: '12px', color: '#999' }}>Email preview (table layout)</div>
            
            {/* Preheader text (hidden in actual email) */}
            {preheader && (
                <div style={{ fontSize: '11px', color: '#666', textAlign: 'center', marginBottom: '4px', fontStyle: 'italic' }}>
                    Preheader: {preheader}
                </div>
            )}
            
            <table role="presentation" cellPadding="0" cellSpacing="0" style={{ width: '100%', maxWidth: 700, margin: '0 auto', borderCollapse: 'collapse' }}>
                <tbody>
                    {/* View Online Link */}
                    {showViewOnline && (
                        <tr>
                            <td style={{ padding: '8px 24px', textAlign: 'center', fontSize: '11px', color: '#666' }}>
                                <a href="#" style={{ color: '#666', textDecoration: 'underline' }}>{viewOnlineText}</a>
                            </td>
                        </tr>
                    )}
                    
                    {/* Navbar */}
                    <tr>
                        <td style={{ padding: '16px', background: navbar.bgColor, color: navbarText, textAlign: navJustify }}>
                            <div style={{ display: hasSecondary ? 'flex' : 'inline-flex', alignItems: 'center', justifyContent: hasSecondary ? 'space-between' : navFlex, gap: '8px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    {navbar.logo ? <img src={navbar.logo} alt="Logo" style={{ height: 36 }} /> : <strong>Brand</strong>}
                                </span>
                                {hasSecondary && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                                        <img src={navbar.secondaryLogo} alt="Secondary logo" style={{ height: 32 }} />
                                    </span>
                                )}
                            </div>
                        </td>
                    </tr>
                    
                    {/* Hero Section */}
                    <tr>
                        <td
                            style={{
                                padding: `${hero.paddingY || 32}px 24px`,
                                color: heroText,
                                ...getHeroBackground(),
                            }}
                        >
                            {hasHeroImage ? (
                                <table role="presentation" cellPadding="0" cellSpacing="0" style={{ width: '100%' }}>
                                    <tbody>
                                        <tr>
                                            <td style={{ width: '55%', verticalAlign: 'middle', paddingRight: '20px' }}>
                                                {renderHeroContent()}
                                            </td>
                                            <td style={{ width: '45%', verticalAlign: 'middle' }}>
                                                <img src={hero.heroImage} alt="Hero" style={{ width: '100%', maxWidth: '280px', height: 'auto', borderRadius: 8 }} />
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            ) : (
                                renderHeroContent()
                            )}
                        </td>
                    </tr>
                    
                    {/* Thumbnail Image */}
                    {thumbnail.image && (
                        <tr>
                            <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                                {thumbnail.link ? (
                                    <a href={thumbnail.link}>
                                        <img
                                            src={thumbnail.image}
                                            alt={thumbnail.alt || 'Featured image'}
                                            style={{ 
                                                width: '100%', 
                                                maxWidth: thumbWidth, 
                                                height: 'auto', 
                                                borderRadius: thumbBorderRadius[thumbnail.borderRadius] || '8px',
                                                boxShadow: thumbnail.shadow ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                                            }}
                                        />
                                    </a>
                                ) : (
                                    <img
                                        src={thumbnail.image}
                                        alt={thumbnail.alt || 'Featured image'}
                                        style={{ 
                                            width: '100%', 
                                            maxWidth: thumbWidth, 
                                            height: 'auto', 
                                            borderRadius: thumbBorderRadius[thumbnail.borderRadius] || '8px',
                                            boxShadow: thumbnail.shadow ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                                        }}
                                    />
                                )}
                                {thumbnail.showCaption && thumbnail.caption && (
                                    <p style={{ fontSize: '12px', color: '#666', marginTop: '8px', fontStyle: 'italic' }}>{thumbnail.caption}</p>
                                )}
                            </td>
                        </tr>
                    )}
                    
                    {/* Pull Quote */}
                    {showPullQuote && pullQuote && (
                        <tr>
                            <td style={{ padding: '0 24px 16px' }}>
                                <div style={{ 
                                    background: pullQuoteBg, 
                                    borderLeft: `4px solid ${pullQuoteBorder}`,
                                    padding: '16px 20px',
                                    fontSize: '16px',
                                    fontStyle: 'italic',
                                    lineHeight: 1.6,
                                }}>
                                    &ldquo;{pullQuote}&rdquo;
                                </div>
                            </td>
                        </tr>
                    )}
                    
                    {/* Abstract / Content */}
                    <tr>
                        <td
                            style={{
                                padding: `${abstractPaddingY}px 24px`,
                                fontSize: 15,
                                lineHeight: abstractLineHeight,
                                textAlign: abstractAlign === 'center' ? 'center' : abstractAlign === 'end' ? 'right' : 'left',
                            }}
                        >
                            <div dangerouslySetInnerHTML={{ __html: abstract }} />
                        </td>
                    </tr>
                    
                    {/* CTA Button */}
                    <tr>
                        <td style={{ padding: `${button.marginTop || 12}px 24px 12px`, textAlign: getTextAlign(button.align || 'center') }}>
                            <a
                                href={getButtonUrl(button)}
                                style={{
                                    display: 'inline-block',
                                    padding: '14px 24px',
                                    borderRadius: btnBorderRadius[button.borderRadius] || '8px',
                                    background: button.bgColor,
                                    color: buttonText,
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    textAlign: 'center',
                                    border: button.showBorder ? `2px solid ${button.borderColor || '#000'}` : 'none',
                                    ...getButtonWidthStyle(button),
                                }}
                            >
                                {button.text}
                            </a>
                        </td>
                    </tr>
                    
                    {/* Divider */}
                    <tr>
                        <td style={{ padding: `${divider.marginTop || 24}px 24px ${divider.marginBottom || 24}px` }}>
                            <div style={getDividerStyle()} />
                        </td>
                    </tr>
                    
                    {/* Footer */}
                    <tr>
                        <td
                            style={{
                                padding: `${footer.paddingY || 20}px 24px`,
                                background: footer.bgColor,
                                color: footer.textColor || autoTextColor(footer.bgColor),
                                textAlign: footer.align === 'center' ? 'center' : footer.align === 'end' ? 'right' : 'left',
                                fontSize: footer.fontSize === 'xs' ? '10px' : footer.fontSize === 'md' ? '14px' : '12px',
                            }}
                        >
                            {/* Social Icons */}
                            {footer.showSocial && (
                                <div style={{ marginBottom: '16px' }}>
                                    {footer.socialTwitter && (
                                        <a href={footer.socialTwitter} style={{ display: 'inline-block', margin: '0 6px', color: 'inherit', textDecoration: 'none' }}>{socialIcons.twitter}</a>
                                    )}
                                    {footer.socialFacebook && (
                                        <a href={footer.socialFacebook} style={{ display: 'inline-block', margin: '0 6px', color: 'inherit', textDecoration: 'none' }}>{socialIcons.facebook}</a>
                                    )}
                                    {footer.socialLinkedin && (
                                        <a href={footer.socialLinkedin} style={{ display: 'inline-block', margin: '0 6px', color: 'inherit', textDecoration: 'none' }}>{socialIcons.linkedin}</a>
                                    )}
                                    {footer.socialInstagram && (
                                        <a href={footer.socialInstagram} style={{ display: 'inline-block', margin: '0 6px', color: 'inherit', textDecoration: 'none' }}>{socialIcons.instagram}</a>
                                    )}
                                </div>
                            )}
                            
                            {/* Company Info */}
                            {footer.companyName && (
                                <p style={{ margin: '0 0 4px', fontWeight: 600 }}>{footer.companyName}</p>
                            )}
                            {footer.address && (
                                <p style={{ margin: '0 0 8px', opacity: 0.8 }}>{footer.address}</p>
                            )}
                            
                            {/* Why Received */}
                            {footer.showWhyReceived && footer.whyReceivedText && (
                                <p style={{ margin: '0 0 8px', opacity: 0.7, fontSize: '11px' }}>{footer.whyReceivedText}</p>
                            )}
                            
                            {/* Footer Text */}
                            {footer.text && (
                                <p style={{ margin: '0 0 12px', whiteSpace: 'pre-line' }}>{footer.text}</p>
                            )}
                            
                            {/* Unsubscribe & Manage Preferences */}
                            <div style={{ marginTop: '8px' }}>
                                {footer.showUnsubscribe !== false && (
                                    <a href={footer.unsubscribeUrl || '#unsubscribe'} style={{ color: 'inherit', textDecoration: 'underline', marginRight: '16px' }}>
                                        {footer.unsubscribeText || 'Unsubscribe'}
                                    </a>
                                )}
                                {footer.showManagePrefs && (
                                    <a href={footer.managePrefsUrl || '#preferences'} style={{ color: 'inherit', textDecoration: 'underline' }}>
                                        Manage Preferences
                                    </a>
                                )}
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}

NewsletterRenderer.propTypes = {
    state: PropTypes.object.isRequired,
}

export default NewsletterRenderer
