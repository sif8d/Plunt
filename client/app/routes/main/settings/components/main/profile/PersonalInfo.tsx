import { useEffect, useState } from "react"

import { useGetProfileQuery, useUpdateProfileMutation } from "~/api/users"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "~/components/ui/input-group"
import { Label } from "~/components/ui/label"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { BIO_MAX_LENGTH, NAME_MAX_LENGTH } from "~/lib/limits"
import { toastError, toastSuccess } from "~/lib/toast"

export default function PersonalInformation() {
  const { data, isLoading } = useGetProfileQuery({ page: 1, limit: 1 })
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation()
  const profile = data?.profile
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [bio, setBio] = useState("")

  useEffect(() => {
    if (!profile) return
    setName(profile.name)
    setUsername(profile.username)
    setBio(profile.bio)
  }, [profile])

  const initialName = profile?.name ?? ""
  const initialUsername = profile?.username ?? ""
  const initialBio = profile?.bio ?? ""
  const changed =
    name !== initialName || username !== initialUsername || bio !== initialBio

  function handleDiscard() {
    setName(initialName)
    setUsername(initialUsername)
    setBio(initialBio)
  }

  async function handleSave() {
    try {
      await updateProfile({
        name: name.trim(),
        username: username.trim().toLowerCase(),
        bio: bio.trim(),
      }).unwrap()
      toastSuccess({
        title: "Profile updated",
        description: "Your profile changes have been saved.",
      })
    } catch (error) {
      toastError({
        title: "Could not update profile",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Personal information</CardTitle>
      </CardHeader>
      <CardContent>
        <Field className="mb-6">
          <Label htmlFor="update-name">Display name</Label>
          <InputGroup>
            <InputGroupInput
              id="update-name"
              name="displayName"
              type="text"
              placeholder="Name"
              value={name}
              maxLength={NAME_MAX_LENGTH}
              onChange={event => setName(event.target.value)}
              aria-describedby="profile-name-description"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>
                {name.length} / {NAME_MAX_LENGTH}
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription id="profile-name-description">
            This is the name shown on your profile and posts.
          </FieldDescription>
        </Field>
        <Field className="mb-6">
          <Label htmlFor="update-username">Username</Label>
          <Input
            placeholder="Username"
            id="update-username"
            name="username"
            value={username}
            onChange={event => setUsername(event.target.value)}
            aria-describedby="profile-username-description"
          />
          <FieldDescription id="profile-username-description">
            Choose a unique username using lowercase letters, numbers, periods,
            and underscores.
          </FieldDescription>
        </Field>

        <Field className="mb-6 max-h-90 gap-2">
          <FieldLabel htmlFor="update-bio">Bio</FieldLabel>
          <InputGroup className="max-h-70 grow">
            <InputGroupTextarea
              className="scrollbar-thin"
              id="update-bio"
              name="bio"
              placeholder="Write your bio..."
              value={bio}
              maxLength={BIO_MAX_LENGTH}
              onChange={event => setBio(event.target.value)}
              aria-describedby="profile-bio-description"
            />
            <InputGroupAddon align="block-end">
              <InputGroupText className="ml-auto">
                {bio.length} / {BIO_MAX_LENGTH}
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription id="profile-bio-description">
            Tell people a little about yourself. Maximum {BIO_MAX_LENGTH}{" "}
            characters.
          </FieldDescription>
        </Field>
      </CardContent>
      <CardFooter className="justify-end">
        <div className="flex gap-1">
          <Button
            variant="outline"
            onClick={handleDiscard}
            disabled={!changed || saving}
          >
            Discard
          </Button>
          <Button
            disabled={!changed || saving || isLoading}
            onClick={() => void handleSave()}
          >
            {saving ? <Spinner /> : null}
            Save
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
