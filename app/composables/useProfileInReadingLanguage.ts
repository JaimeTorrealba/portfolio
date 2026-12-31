import { computed } from 'vue'
import { experiences, person, sites, type Experience, type ProfileLink } from '#shared/profile'
import { experiencesSpanish, personSpanish, sitesSpanish } from '~~/i18n/profileSpanish'
import { useReadingLanguage } from '@/composables/useReadingLanguage'

type SiteOverrides = Partial<Record<keyof typeof sites, Partial<ProfileLink>>>
type ExperienceOverrides = Record<string, Partial<Experience>>

interface ProfileOverrides {
  person: Partial<typeof person>
  sites: SiteOverrides
  experiences: ExperienceOverrides
}

// English is the base; each other language only overrides the fields it translates.
const PROFILE_OVERRIDES_BY_READING_LANGUAGE: Record<string, ProfileOverrides> = {
  en: { person: {}, sites: {}, experiences: {} },
  es: { person: personSpanish, sites: sitesSpanish, experiences: experiencesSpanish }
}

const overrideSitesByKey = (siteOverrides: SiteOverrides) =>
  Object.fromEntries(
    Object.entries(sites).map(([siteKey, site]) => [
      siteKey,
      { ...site, ...siteOverrides[siteKey as keyof typeof sites] }
    ])
  ) as typeof sites

// `englishRole` stays with each experience: the Experience card colours its role badge by
// the English role, whatever the language.
const overrideExperiencesById = (experienceOverrides: ExperienceOverrides) =>
  experiences.map((experience) => ({
    ...experience,
    ...experienceOverrides[experience.id],
    englishRole: experience.role
  }))

// The profile the home page shows (shared/profile.ts), in the Reading language.
export const useProfileInReadingLanguage = () => {
  const { readingLanguage } = useReadingLanguage()
  const profileOverrides = computed(
    () => PROFILE_OVERRIDES_BY_READING_LANGUAGE[readingLanguage.value] ?? PROFILE_OVERRIDES_BY_READING_LANGUAGE.en!
  )

  return {
    personInReadingLanguage: computed(() => ({ ...person, ...profileOverrides.value.person })),
    sitesInReadingLanguage: computed(() => overrideSitesByKey(profileOverrides.value.sites)),
    experiencesInReadingLanguage: computed(() =>
      overrideExperiencesById(profileOverrides.value.experiences)
    )
  }
}
