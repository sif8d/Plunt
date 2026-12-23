import {
  useGetSettingsSectionQuery,
  useUpdateSettingsSectionMutation,
} from "~/api/users"
import type { ApiOwnSettings, ApiSettingsSection } from "~/types"

export function useSettingsSection<K extends ApiSettingsSection>(section: K) {
  const query = useGetSettingsSectionQuery(section)
  const [update, mutation] = useUpdateSettingsSectionMutation()
  const data = query.data?.data as ApiOwnSettings[K] | undefined

  async function updateSection(body: Record<string, unknown>) {
    return update({ section, body }).unwrap()
  }

  return {
    data,
    isLoading: query.isLoading,
    isError: query.isError,
    updateSection,
    isUpdating: mutation.isLoading,
  }
}
