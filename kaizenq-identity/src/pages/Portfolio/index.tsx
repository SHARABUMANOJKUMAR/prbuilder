import React, { useState, useEffect, useRef, useCallback } from 'react'
import type { PortfolioData, PortfolioThemeId } from './types.ts'
import { loadPortfolioDraft, savePortfolioDraft, clearPortfolioDraft } from './storage.ts'
import { SAMPLE_PORTFOLIO_DATA, DEFAULT_EMPTY_PORTFOLIO } from './sampleData.ts'
import { PortfolioToolbar } from './components/builder/PortfolioToolbar.tsx'
import { PortfolioValidationBar } from './components/builder/PortfolioValidationBar.tsx'
import { PortfolioEditor, type PortfolioAccordionSection } from './components/builder/PortfolioEditor.tsx'
import { PortfolioPreviewFrame } from './components/builder/PortfolioPreviewFrame.tsx'
import { GuidedStepperBar, type StepItem } from '../../components/ui/GuidedStepperBar.tsx'
import { ResumeImportModal } from './components/builder/ResumeImportModal.tsx'
import { DraftMigrationModal } from '../../components/auth/DraftMigrationModal.tsx'
import { PortfolioCompletionModal } from '../../components/portfolio/PortfolioCompletionModal.tsx'
import { CheckoutModal } from '../../components/payment/CheckoutModal.tsx'
import { PremiumUpgradeModal } from '../../components/payment/PremiumUpgradeModal.tsx'
import { PortfolioPricingSection } from './components/builder/PortfolioPricingSection.tsx'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { useApp } from '../../app/providers/AppContext.ts'
import { useEntitlements } from '../../hooks/useEntitlements.ts'
import { portfolioService, type PortfolioRow } from '../../services/portfolioService.ts'
import { Cloud, HardDrive, AlertTriangle, X, CheckCircle2 } from 'lucide-react'

export interface PortfolioProps {
  onBack?: () => void
  onViewPublic?: () => void
}

type SaveState = 'saving' | 'saved_cloud' | 'saved_local' | 'offline' | 'error'

export const PortfolioPage: React.FC<PortfolioProps> = ({ onBack, onViewPublic }) => {
  const { user, isConfigured } = useAuth()
  const { setIsAuthOpen, setAuthMode, setCurrentRoute } = useApp()
  const entitlements = useEntitlements()
  const { isThemeUnlocked, refreshEntitlements } = entitlements

  // Initialize portfolio state safely from localStorage
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(() => {
    const loaded = loadPortfolioDraft()
    return loaded.data
  })

  const [cloudPortfolio, setCloudPortfolio] = useState<PortfolioRow | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('saved_local')
  const [lastSavedText, setLastSavedText] = useState<string>('Saved to browser')
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor')
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false)
  const [isMigrationModalOpen, setIsMigrationModalOpen] = useState<boolean>(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false)
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState<boolean>(false)
  const [unlockedSuccessMsg, setUnlockedSuccessMsg] = useState<string | null>(null)
  const [upgradeModal, setUpgradeModal] = useState<{
    isOpen: boolean
    itemId: PortfolioThemeId
  }>({
    isOpen: false,
    itemId: 'creative',
  })
  const [checkoutModal, setCheckoutModal] = useState<{
    isOpen: boolean
    productId: string
    productTitle: string
    pricePaise: number
    couponCode?: string
    autoLaunchCashfree?: boolean
    targetTheme?: PortfolioThemeId
  }>({
    isOpen: false,
    productId: '',
    productTitle: '',
    pricePaise: 29900,
  })

  // 10-Step Guided Portfolio Builder Workflow
  const PORTFOLIO_STEPS: StepItem[] = [
    { id: 'profile', label: 'Profile & Bio', shortLabel: 'Profile' },
    { id: 'skills', label: 'Core Skills', shortLabel: 'Skills' },
    { id: 'projects', label: 'Featured Projects', shortLabel: 'Projects' },
    { id: 'experience', label: 'Work Experience', shortLabel: 'Experience' },
    { id: 'education', label: 'Education', shortLabel: 'Education' },
    { id: 'contact', label: 'Contact & Links', shortLabel: 'Contact' },
    { id: 'theme', label: 'Theme Selection', shortLabel: 'Theme' },
    { id: 'customization', label: 'Layout & Styling', shortLabel: 'Design' },
    { id: 'preview', label: 'Live Preview', shortLabel: 'Preview' },
    { id: 'publish', label: 'Publish & Launch', shortLabel: 'Publish' },
  ]

  const [activeStepIndex, setActiveStepIndex] = useState<number>(0)
  const [activeSection, setActiveSection] = useState<PortfolioAccordionSection>('profile')

  const handleStepClick = (index: number) => {
    setActiveStepIndex(index)
    const step = PORTFOLIO_STEPS[index]
    if (!step) return

    if (
      ['profile', 'skills', 'projects', 'experience', 'education', 'contact'].includes(
        step.id,
      )
    ) {
      setActiveSection(step.id as PortfolioAccordionSection)
      setMobileView('editor')
    } else if (step.id === 'theme') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (step.id === 'customization') {
      setMobileView('editor')
    } else if (step.id === 'preview') {
      setMobileView('preview')
    } else if (step.id === 'publish') {
      setIsCompletionModalOpen(true)
    }
  }

  const handleNextStep = () => {
    if (activeStepIndex < PORTFOLIO_STEPS.length - 1) {
      handleStepClick(activeStepIndex + 1)
    }
  }

  const handlePrevStep = () => {
    if (activeStepIndex > 0) {
      handleStepClick(activeStepIndex - 1)
    }
  }

  const stepsWithCompletion = PORTFOLIO_STEPS.map((step) => {
    let isCompleted = false
    if (step.id === 'profile') {
      isCompleted = Boolean(portfolioData.profile.fullName && portfolioData.profile.title)
    } else if (step.id === 'skills') {
      isCompleted =
        (portfolioData.skills.languages.length +
          portfolioData.skills.frameworks.length +
          portfolioData.skills.tools.length) >
        0
    } else if (step.id === 'projects') {
      isCompleted = portfolioData.projects.length > 0 && Boolean(portfolioData.projects[0]?.title)
    } else if (step.id === 'experience') {
      isCompleted = portfolioData.experience.length > 0
    } else if (step.id === 'education') {
      isCompleted = portfolioData.education.length > 0
    } else if (step.id === 'contact') {
      isCompleted = Boolean(
        portfolioData.profile.email ||
          portfolioData.contact?.email ||
          (portfolioData.contact?.socialLinks && portfolioData.contact.socialLinks.length > 0),
      )
    } else if (step.id === 'theme') {
      isCompleted = Boolean(portfolioData.theme)
    } else if (step.id === 'customization') {
      isCompleted = true
    } else if (step.id === 'preview') {
      isCompleted = false
    } else if (step.id === 'publish') {
      isCompleted = false
    }
    return { ...step, isCompleted }
  })

  // Tracking pending updates and async request sequence to avoid stale overwrites
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const latestRequestIdRef = useRef<number>(0)
  const pendingDataRef = useRef<PortfolioData>(portfolioData)

  // Cloud load & local migration detection
  const checkCloudData = useCallback(async (userId: string) => {
    try {
      const { data: cloudRec } = await portfolioService.getUserPortfolio(userId)
      const local = loadPortfolioDraft()

      if (cloudRec && cloudRec.portfolio_data) {
        setCloudPortfolio(cloudRec)
        // If local draft is custom (not sample) and differs, offer choice
        if (!local.isSample && JSON.stringify(local.data) !== JSON.stringify(cloudRec.portfolio_data)) {
          setIsMigrationModalOpen(true)
        } else {
          // Cloud record is the source of truth
          const cData = cloudRec.portfolio_data as unknown as PortfolioData
          setPortfolioData(cData)
          pendingDataRef.current = cData
          setSaveState('saved_cloud')
          const time = new Date(cloudRec.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          setLastSavedText(`Saved to cloud at ${time}`)
        }
      } else if (!local.isSample) {
        // No cloud record, but user has a real local draft
        setIsMigrationModalOpen(true)
      }
    } catch (err) {
      console.warn('Failed to fetch cloud portfolio:', err)
      setSaveState('saved_local')
      setLastSavedText('Saved to browser (offline)')
    }
  }, [])

  useEffect(() => {
    if (user?.id && isConfigured) {
      checkCloudData(user.id)
    }
  }, [user?.id, isConfigured, checkCloudData])

  // Save to Cloud and Local Backup with Sequence ID
  const persistData = useCallback(
    async (dataToSave: PortfolioData) => {
      // 1. Instant local storage backup
      savePortfolioDraft(dataToSave)

      // 2. Network connectivity check
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSaveState('offline')
        setLastSavedText('Offline • Saved to local draft')
        return
      }

      // 3. Increment request sequence
      const currentRequestId = ++latestRequestIdRef.current

      if (user?.id && isConfigured) {
        try {
          const { data: savedRow, error } = await portfolioService.saveUserPortfolio(
            user.id,
            dataToSave,
            dataToSave.profile.slug,
          )

          // Discard stale response if a newer edit occurred
          if (currentRequestId !== latestRequestIdRef.current) {
            return
          }

          if (error) throw error

          if (savedRow) {
            setCloudPortfolio(savedRow)
          }

          setSaveState('saved_cloud')
          const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          setLastSavedText(`Saved to cloud at ${now}`)
        } catch {
          if (currentRequestId === latestRequestIdRef.current) {
            setSaveState('error')
            setLastSavedText('Save failed • Retrying when connected')
          }
        }
      } else {
        setSaveState('saved_local')
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        setLastSavedText(`Saved to browser at ${now}`)
      }
    },
    [user?.id, isConfigured],
  )

  // Reconnect listener to retry pending edits safely
  useEffect(() => {
    const handleOnline = () => {
      if (user?.id && isConfigured) {
        setSaveState('saving')
        setLastSavedText('Reconnected • Syncing changes...')
        persistData(pendingDataRef.current)
      }
    }

    const handleOffline = () => {
      setSaveState('offline')
      setLastSavedText('Connection lost • Working offline')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [user?.id, isConfigured, persistData])

  // Auto-save debounce logic
  const handleDataChange = (updated: PortfolioData) => {
    setPortfolioData(updated)
    pendingDataRef.current = updated
    setSaveState('saving')
    setLastSavedText('Saving changes...')

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }

    autoSaveTimerRef.current = setTimeout(() => {
      persistData(updated)
    }, 1200)
  }

  // Explicit Save Draft button click
  const handleManualSave = async () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }
    setSaveState('saving')
    setLastSavedText('Saving changes...')
    await persistData(portfolioData)
    setIsCompletionModalOpen(true)
  }

  // Handle migration modal decisions
  const handleImportToCloud = async () => {
    if (user?.id) {
      const local = loadPortfolioDraft()
      const { data: savedRow } = await portfolioService.saveUserPortfolio(user.id, local.data, local.data.profile.slug)
      if (savedRow) setCloudPortfolio(savedRow)
      setPortfolioData(local.data)
      pendingDataRef.current = local.data
      setSaveState('saved_cloud')
      setLastSavedText('Local draft synced to cloud')
    }
  }

  const handleKeepCloud = async () => {
    if (cloudPortfolio?.portfolio_data) {
      const cloudData = cloudPortfolio.portfolio_data as unknown as PortfolioData
      setPortfolioData(cloudData)
      pendingDataRef.current = cloudData
      savePortfolioDraft(cloudData)
      setSaveState('saved_cloud')
      setLastSavedText('Synced with cloud version')
    }
  }

  // Theme switch (preserves all data; gates Pro themes behind PremiumUpgradeModal)
  const handleChangeTheme = (theme: PortfolioThemeId) => {
    if (!isThemeUnlocked(theme)) {
      setUpgradeModal({
        isOpen: true,
        itemId: theme,
      })
      return
    }
    handleDataChange({
      ...portfolioData,
      theme,
    })
  }

  // Slug edit
  const handleChangeSlug = (slug: string) => {
    handleDataChange({
      ...portfolioData,
      profile: {
        ...portfolioData.profile,
        slug,
      },
    })
  }

  // Load sample demo data
  const handleLoadSample = () => {
    handleDataChange(SAMPLE_PORTFOLIO_DATA)
  }

  // Confirmed Clear all data
  const handleConfirmClearAll = () => {
    clearPortfolioDraft()
    setPortfolioData(DEFAULT_EMPTY_PORTFOLIO)
    pendingDataRef.current = DEFAULT_EMPTY_PORTFOLIO
    setIsResetConfirmOpen(false)
    setSaveState('saved_local')
    setLastSavedText('Draft reset to blank')

    if (user?.id && isConfigured) {
      portfolioService.saveUserPortfolio(user.id, DEFAULT_EMPTY_PORTFOLIO, DEFAULT_EMPTY_PORTFOLIO.profile.slug).catch(console.warn)
    }
  }

  // Confirm import from ATS resume
  const handleConfirmImport = (imported: PortfolioData) => {
    handleDataChange(imported)
  }

  // Clean up auto-save timer on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }
    }
  }, [])

  const isSaved = saveState === 'saved_cloud' || saveState === 'saved_local'

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col">
      {/* 1. Header Toolbar */}
      <PortfolioToolbar
        data={portfolioData}
        onChangeSlug={handleChangeSlug}
        onChangeTheme={handleChangeTheme}
        isThemeUnlocked={isThemeUnlocked}
        onSaveDraft={handleManualSave}
        isSaved={isSaved}
        lastSavedText={lastSavedText}
        onLoadSample={handleLoadSample}
        onClearAll={() => setIsResetConfirmOpen(true)}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onViewPublic={() => onViewPublic?.()}
        onOpenCompletionModal={() => setIsCompletionModalOpen(true)}
        onBack={onBack}
        mobileView={mobileView}
        onToggleMobileView={setMobileView}
        onChangeCustomization={(customization) =>
          handleDataChange({
            ...portfolioData,
            customization,
          })
        }
      />

      {/* Unlocked Entitlement Success Feedback Banner */}
      {unlockedSuccessMsg && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2.5 flex items-center justify-between text-xs font-semibold shadow-md animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-100" />
            <span>{unlockedSuccessMsg}</span>
          </div>
          <button
            onClick={() => setUnlockedSuccessMsg(null)}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. Guided 10-Step Workflow Stepper Bar */}
      <GuidedStepperBar
        steps={stepsWithCompletion}
        activeStepIndex={activeStepIndex}
        onStepClick={handleStepClick}
        onNext={handleNextStep}
        onPrev={handlePrevStep}
        title="Portfolio Guided Builder"
      />

      {/* 3. Top Pricing & Themes Section */}
      <PortfolioPricingSection
        currentTheme={portfolioData.theme}
        onSelectTheme={handleChangeTheme}
        entitlements={entitlements}
        onProceedToCheckout={(productId, amountPaise, title, couponCode) => {
          setCheckoutModal({
            isOpen: true,
            productId,
            productTitle: title,
            pricePaise: amountPaise,
            couponCode,
            autoLaunchCashfree: true,
            targetTheme: productId.includes('theme')
              ? (productId.replace('pro-theme-', '') as PortfolioThemeId)
              : undefined,
          })
        }}
        onNavigateToDomainManager={() => {
          setCurrentRoute('publish')
        }}
      />

      {/* 3. Responsive Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* Left Column: Form Editor */}
        <div
          className={`w-full lg:w-[48%] xl:w-[45%] flex flex-col border-r border-[#E2E8F0] bg-white overflow-y-auto ${
            mobileView === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 sm:p-6 space-y-4">
            {/* Storage status badge */}
            <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#64748B]">
              {user && isConfigured ? (
                <Cloud className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              ) : (
                <HardDrive className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-semibold text-[#111827]">
                  {user && isConfigured ? 'Cloud Sync Active:' : 'Local Storage Mode:'}
                </span>{' '}
                {user && isConfigured
                  ? `Your draft is continuously saved to your private Firebase cloud account and backed up in this browser.`
                  : `Your portfolio is saved in your browser's local storage. Sign in with Firebase to sync your drafts across devices and publish online.`}
              </div>
            </div>

            {/* Validation & Completeness Bar */}
            <PortfolioValidationBar data={portfolioData} />

            {/* Interactive Accordion Editor */}
            <PortfolioEditor
              data={portfolioData}
              onChange={handleDataChange}
              onOpenCompletionModal={() => setIsCompletionModalOpen(true)}
              activeSection={activeSection}
              onSectionChange={(sec) => {
                setActiveSection(sec)
                const stepIdx = PORTFOLIO_STEPS.findIndex((s) => s.id === sec)
                if (stepIdx !== -1) setActiveStepIndex(stepIdx)
              }}
            />
          </div>
        </div>

        {/* Right Column: Live Portfolio Preview Frame */}
        <div
          className={`w-full lg:w-[52%] xl:w-[55%] flex-1 bg-[#F1F5F9] overflow-hidden flex flex-col ${
            mobileView === 'editor' ? 'hidden lg:flex flex-col' : 'flex flex-col'
          }`}
        >
          <PortfolioPreviewFrame
            data={portfolioData}
            onChangeTheme={handleChangeTheme}
            onOpenPublicView={() => onViewPublic?.()}
          />
        </div>
      </main>

      {/* 3. Resume Import Modal */}
      <ResumeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentPortfolio={portfolioData}
        onConfirmImport={handleConfirmImport}
      />

      {/* 4. Local-to-Cloud Draft Migration Modal */}
      <DraftMigrationModal
        isOpen={isMigrationModalOpen}
        onClose={() => setIsMigrationModalOpen(false)}
        onImportToCloud={handleImportToCloud}
        onKeepCloud={handleKeepCloud}
        hasLocalPortfolio={true}
        hasCloudPortfolio={Boolean(cloudPortfolio)}
        localSavedTime={portfolioData.updatedAt ? new Date(portfolioData.updatedAt).toLocaleTimeString() : null}
        cloudSavedTime={cloudPortfolio?.updated_at ? new Date(cloudPortfolio.updated_at).toLocaleTimeString() : null}
      />

      {/* 5. Destructive Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <h3 className="text-base font-bold text-[#111827]">Reset Portfolio Draft?</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="text-[#64748B] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to clear your current portfolio draft? All configured projects, biography, skills, and theme customizations will be reset to a clean blank state. This action cannot be undone.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:text-[#111827] hover:bg-[#F8FAFC] transition-colors"
              >
                Keep Current Draft
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors shadow-sm"
              >
                Confirm & Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Portfolio Completion & Publishing Modal */}
      <PortfolioCompletionModal
        isOpen={isCompletionModalOpen}
        onClose={() => setIsCompletionModalOpen(false)}
        portfolioData={portfolioData}
        cloudPortfolio={cloudPortfolio}
        onRefreshCloudPortfolio={async () => {
          if (user?.id) await checkCloudData(user.id)
        }}
        onPreview={() => onViewPublic?.()}
        onOpenAuth={() => {
          setIsAuthOpen(true)
          setAuthMode('signup')
        }}
        onSlugChange={handleChangeSlug}
      />

      {/* 7. Premium Upgrade Modal for Pro Portfolio Themes */}
      <PremiumUpgradeModal
        isOpen={upgradeModal.isOpen}
        itemType="portfolio_theme"
        itemId={upgradeModal.itemId}
        isOwned={isThemeUnlocked(upgradeModal.itemId)}
        onClose={() => setUpgradeModal((prev) => ({ ...prev, isOpen: false }))}
        onApplyOwned={() => {
          handleDataChange({
            ...portfolioData,
            theme: upgradeModal.itemId,
          })
          setUpgradeModal((prev) => ({ ...prev, isOpen: false }))
        }}
        onProceedToCheckout={(productId, pricePaise, title, couponCode) => {
          setUpgradeModal((prev) => ({ ...prev, isOpen: false }))
          setCheckoutModal({
            isOpen: true,
            productId,
            productTitle: title,
            pricePaise,
            couponCode,
            autoLaunchCashfree: true,
            targetTheme: upgradeModal.itemId,
          })
        }}
      />

      {/* 8. UPI Checkout Modal for Pro Portfolio Themes */}
      <CheckoutModal
        isOpen={checkoutModal.isOpen}
        productId={checkoutModal.productId}
        productTitle={checkoutModal.productTitle}
        productCategory={checkoutModal.productId.startsWith('pro-all-access') ? 'bundle' : 'portfolio_theme'}
        pricePaise={checkoutModal.pricePaise}
        initialCouponCode={checkoutModal.couponCode}
        autoLaunchCashfree={checkoutModal.autoLaunchCashfree}
        onClose={() => setCheckoutModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={async () => {
          await refreshEntitlements()
          if (checkoutModal.targetTheme) {
            handleDataChange({
              ...portfolioData,
              theme: checkoutModal.targetTheme,
            })
            setUnlockedSuccessMsg(`Premium Theme Unlocked! Your portfolio is now active in ${checkoutModal.productTitle}.`)
            setTimeout(() => setUnlockedSuccessMsg(null), 6000)
          }
        }}
      />
    </div>
  )
}

export default PortfolioPage
