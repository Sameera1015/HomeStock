import { useEffect, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { useToast } from '../context/ToastContext.js'
import {
  createHouseholdApi,
  getMyHouseholdApi,
  joinHouseholdApi,
  renameHouseholdApi,
  promoteHouseholdMemberApi,
  demoteHouseholdMemberApi,
  removeHouseholdMemberApi,
  ApiError,
} from '../utils/api.js'
import { getCurrentUserProfile } from '../utils/userProfile.js'

function getInitials(name) {
  return name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'HM'
}

function getMemberColor(email = '') {
  const colors = ['green', 'gold', 'blue', 'rose']
  const index = email.split('').reduce((total, character) => total + character.charCodeAt(0), 0)
  return colors[index % colors.length]
}

function Household() {
  const { showToast } = useToast()
  const userProfile = getCurrentUserProfile()
  const [household, setHousehold] = useState(null)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [joinOpen, setJoinOpen] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [joinError, setJoinError] = useState('')
  const [createError, setCreateError] = useState('')
  const [copyMessage, setCopyMessage] = useState('')
  const [memberMessage, setMemberMessage] = useState('')
  const [joining, setJoining] = useState(false)
  const [creating, setCreating] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [pendingMemberRemoval, setPendingMemberRemoval] = useState(null)
  const [pendingMemberPromotion, setPendingMemberPromotion] = useState(null)
  const [pendingMemberDemotion, setPendingMemberDemotion] = useState(null)
  const [editingName, setEditingName] = useState(false)
  const [editedHouseholdName, setEditedHouseholdName] = useState('')
  const [nameError, setNameError] = useState('')
  const [savingName, setSavingName] = useState(false)

  function mapHousehold(response) {
    const nextHousehold = response?.household
    if (!nextHousehold) {
      setHousehold(null)
      setMembers([])
      return
    }

    setHousehold(nextHousehold)
    setMembers(
      (nextHousehold.members || []).map((member) => {
        const user = member.user || {}
        const name = user.name || 'Household member'
        const email = user.email || ''
        return {
          id: user._id || user.id || '',
          name,
          email,
          role: member.role,
          initials: getInitials(name),
          color: getMemberColor(email),
        }
      }),
    )
  }

  async function refreshHousehold({ silent = false } = {}) {
    setLoading(true)
    try {
      const response = await getMyHouseholdApi()
      mapHousehold(response)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setHousehold(null)
        setMembers([])
        if (!silent) setJoinOpen(false)
      } else {
        const message = error?.message || 'Could not load household information.'
        showToast(message, 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    async function loadHousehold() {
      try {
        const response = await getMyHouseholdApi()
        if (ignore) return

        const nextHousehold = response?.household
        if (!nextHousehold) {
          setHousehold(null)
          setMembers([])
          return
        }

        setHousehold(nextHousehold)
        setMembers(
          (nextHousehold.members || []).map((member) => {
            const user = member.user || {}
            const name = user.name || 'Household member'
            const email = user.email || ''
            return {
              id: user._id || user.id || '',
              name,
              email,
              role: member.role,
              initials: getInitials(name),
              color: getMemberColor(email),
            }
          }),
        )
      } catch (error) {
        if (ignore) return
        if (error instanceof ApiError && error.status !== 404) {
          setJoinError(error.message || 'Could not load household information.')
        } else if (!(error instanceof ApiError)) {
          setJoinError(error?.message || 'Could not load household information.')
        }
        setHousehold(null)
        setMembers([])
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadHousehold()
    return () => {
      ignore = true
    }
  }, [])

  const normalizedUserEmail = userProfile?.email?.toLowerCase()
  const currentMember = members.find((member) =>
    member.email?.toLowerCase() === normalizedUserEmail,
  )
  const currentUserRole = currentMember?.role || null
  const canManageMembers = currentUserRole === 'Admin'
  const householdCreatorId =
    typeof household?.admin === 'object'
      ? household.admin?._id
      : household?.admin
  const adminCount = members.filter((member) => member.role === 'Admin').length

  async function handleCreate(event) {
    event.preventDefault()
    if (creating) return

    setCreating(true)
    setCreateError('')
    try {
      const response = await createHouseholdApi()
      showToast(response?.message || 'Household created successfully.', 'success')
      window.dispatchEvent(new Event('homestock:inventory-changed'))
      await refreshHousehold({ silent: true })
    } catch (error) {
      const message = error?.message || 'Could not create the household.'
      setCreateError(message)
      showToast(message, 'error')
    } finally {
      setCreating(false)
    }
  }

  async function handleJoin(event) {
    event.preventDefault()
    if (joining) return

    const code = inviteCode.trim()
    if (!code) {
      setJoinError('Invite code is required.')
      return
    }

    setJoining(true)
    setJoinError('')
    try {
      const response = await joinHouseholdApi(code)
      showToast(response?.message || 'Joined household successfully.', 'success')
      setInviteCode('')
      setJoinOpen(false)
      window.dispatchEvent(new Event('homestock:inventory-changed'))
      await refreshHousehold({ silent: true })
    } catch (error) {
      const message = error?.message || 'Could not join the household.'
      setJoinError(message)
      showToast(message, 'error')
    } finally {
      setJoining(false)
    }
  }

  function openNameEditor() {
    if (!canManageMembers || !household) return
    setEditedHouseholdName(household.name)
    setNameError('')
    setEditingName(true)
  }

  async function handleRename(event) {
    event.preventDefault()
    if (savingName) return

    const name = editedHouseholdName.trim()
    if (!name) {
      setNameError('Household name is required.')
      return
    }

    setSavingName(true)
    setNameError('')
    try {
      const response = await renameHouseholdApi(name)
      showToast(response?.message || 'Household name updated successfully.', 'success')
      setEditingName(false)
      setEditedHouseholdName('')
      await refreshHousehold({ silent: true })
    } catch (error) {
      const message = error?.message || 'Could not update the household name.'
      setNameError(message)
      showToast(message, 'error')
    } finally {
      setSavingName(false)
    }
  }

  function handleRemoveMember(member) {
    if (
      !canManageMembers ||
      member.role !== 'Member' ||
      member.email?.toLowerCase() === normalizedUserEmail
    ) return
    setPendingMemberRemoval(member)
  }

  function handlePromoteMember(member) {
    if (
      !canManageMembers ||
      member.role !== 'Member' ||
      member.email?.toLowerCase() === normalizedUserEmail
    ) return
    setPendingMemberPromotion(member)
  }

  function handleDemoteMember(member) {
    if (
      !canManageMembers ||
      member.role !== 'Admin' ||
      member.email?.toLowerCase() === normalizedUserEmail ||
      member.id === householdCreatorId
    ) return
    setPendingMemberDemotion(member)
  }

  async function confirmPromoteMember() {
    if (!pendingMemberPromotion || actionLoading) return

    setActionLoading(true)
    try {
      const response = await promoteHouseholdMemberApi(pendingMemberPromotion.id)
      showToast(
        response?.message || `${pendingMemberPromotion.name} is now an Admin.`,
        'success',
      )
      setMemberMessage(`${pendingMemberPromotion.name} is now an Admin.`)
      setPendingMemberPromotion(null)
      await refreshHousehold({ silent: true })
    } catch (error) {
      const message = error?.message || 'This member could not be promoted.'
      showToast(message, 'error')
    } finally {
      setActionLoading(false)
    }
  }

  async function confirmDemoteMember() {
    if (!pendingMemberDemotion || actionLoading) return

    setActionLoading(true)
    try {
      const response = await demoteHouseholdMemberApi(pendingMemberDemotion.id)
      showToast(
        response?.message || `${pendingMemberDemotion.name} is now a Member.`,
        'success',
      )
      setMemberMessage(`${pendingMemberDemotion.name} is now a Member.`)
      setPendingMemberDemotion(null)
      await refreshHousehold({ silent: true })
    } catch (error) {
      const message = error?.message || 'This Admin could not be demoted.'
      showToast(message, 'error')
    } finally {
      setActionLoading(false)
    }
  }

  async function confirmRemoveMember() {
    if (!pendingMemberRemoval || actionLoading) return

    setActionLoading(true)
    try {
      const response = await removeHouseholdMemberApi(pendingMemberRemoval.id)
      showToast(
        response?.message || `${pendingMemberRemoval.name} was removed from the household.`,
        'success',
      )
      setMemberMessage(`${pendingMemberRemoval.name} was removed from the household.`)
      setPendingMemberRemoval(null)
      await refreshHousehold({ silent: true })
    } catch (error) {
      const message = error?.message || 'This member could not be removed.'
      showToast(message, 'error')
    } finally {
      setActionLoading(false)
    }
  }

  async function copyInviteCode() {
    if (!household?.inviteCode) return

    try {
      await navigator.clipboard.writeText(household.inviteCode)
      setCopyMessage('Invitation code copied.')
    } catch {
      setCopyMessage('Could not copy the code. Select and copy it instead.')
    }
  }

  return (
    <>
      <div className="page-stack">
        <section className="page-heading">
          <div>
            <p className="page-overline">YOUR SHARED SPACE</p>
            <h1>Household</h1>
            <p className="page-subtitle">Manage the people and details in your home.</p>
          </div>
          <button
            className="button button-primary"
            type="button"
            onClick={() => {
              setJoinOpen((open) => !open)
              setJoinError('')
              setCopyMessage('')
            }}
            disabled={loading}
          >
            <span aria-hidden="true">+</span> Join household
          </button>
        </section>

        <section className="household-overview content-card">
          <span className="household-home-icon" aria-hidden="true">⌂</span>
          <div className="household-overview-details">
            <p className="card-overline">HOUSEHOLD</p>
            <div className="section-heading">
              <h2>{household?.name || (loading ? 'Loading household...' : 'No household yet')}</h2>
              {canManageMembers && household && !editingName && (
                <button
                  className="member-promote-button"
                  type="button"
                  onClick={openNameEditor}
                >
                  Edit
                </button>
              )}
            </div>
            {canManageMembers && editingName && (
              <form className="invite-form" onSubmit={handleRename} noValidate>
                <label htmlFor="household-edit-name">Household name</label>
                <input
                  id="household-edit-name"
                  type="text"
                  value={editedHouseholdName}
                  onChange={(event) => {
                    setEditedHouseholdName(event.target.value)
                    setNameError('')
                  }}
                  placeholder="Household name"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'household-edit-name-error' : undefined}
                  disabled={savingName}
                />
                {nameError && (
                  <p className="field-error" id="household-edit-name-error">{nameError}</p>
                )}
                <div className="form-actions">
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={() => {
                      setEditingName(false)
                      setNameError('')
                    }}
                    disabled={savingName}
                  >
                    Cancel
                  </button>
                  <button className="button button-primary" type="submit" disabled={savingName}>
                    {savingName ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            )}
            <p className="page-subtitle">A shared space for keeping the home stocked.</p>
          </div>
          <span className="member-count">{members.length} members</span>
        </section>

        <div className="household-columns">
          <section className="content-card" aria-labelledby="members-title">
            <div className="section-heading">
              <div>
                <h2 id="members-title">Family members</h2>
                <p>People with access to this household.</p>
              </div>
            </div>
            <div className="member-list">
              {members.map((member) => (
                <article className="member-row" key={member.id || member.email}>
                  <span className={`member-avatar member-avatar-${member.color}`} aria-hidden="true">
                    {member.initials}
                  </span>
                  <div className="member-details">
                    <strong>{member.name}</strong>
                    <span>{member.email}</span>
                  </div>
                  <span className={`role-chip${member.role === 'Admin' ? ' role-chip-admin' : ''}`}>
                    {member.role}
                  </span>
                  {canManageMembers &&
                    member.role === 'Member' &&
                    member.email?.toLowerCase() !== normalizedUserEmail && (
                    <div className="member-actions">
                      <button
                        className="member-promote-button"
                        type="button"
                        onClick={() => handlePromoteMember(member)}
                        aria-label={`Make ${member.name} an Admin`}
                        disabled={actionLoading}
                      >
                        Make Admin
                      </button>
                      <button
                        className="member-remove-button"
                        type="button"
                        onClick={() => handleRemoveMember(member)}
                        aria-label={`Remove ${member.name}`}
                        disabled={actionLoading}
                      >
                        Remove Member
                      </button>
                    </div>
                  )}
                  {canManageMembers &&
                    member.role === 'Admin' &&
                    adminCount > 1 &&
                    member.email?.toLowerCase() !== normalizedUserEmail &&
                    member.id !== String(householdCreatorId || '') && (
                    <div className="member-actions">
                      <button
                        className="member-promote-button"
                        type="button"
                        onClick={() => handleDemoteMember(member)}
                        aria-label={`Make ${member.name} a regular Member`}
                        disabled={actionLoading}
                      >
                        Make Member
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
            {memberMessage && (
              <p className="inline-success member-update-message" role="status">
                {memberMessage}
              </p>
            )}
          </section>

          <div className="household-side-column">
            {!loading && !household && (
              <section className="content-card invite-form-card" aria-labelledby="create-household-title">
                <div className="section-heading">
                  <div>
                    <h2 id="create-household-title">Create household</h2>
                    <p>Create a household for your family.</p>
                  </div>
                </div>
                <form className="invite-form" onSubmit={handleCreate} noValidate>
                  {createError && (
                    <p className="field-error" role="alert">{createError}</p>
                  )}
                  <button className="button button-primary" type="submit" disabled={creating}>
                    {creating ? 'Creating...' : 'Create household'}
                  </button>
                </form>
              </section>
            )}

            {joinOpen && (
              <section className="content-card invite-form-card" aria-labelledby="join-household-title">
                <div className="section-heading">
                  <div>
                    <h2 id="join-household-title">Join household</h2>
                    <p>Enter an invitation code to join.</p>
                  </div>
                </div>
                <form className="invite-form" onSubmit={handleJoin} noValidate>
                  <label htmlFor="invite-code-input">Invitation code</label>
                  <input
                    id="invite-code-input"
                    type="text"
                    value={inviteCode}
                    onChange={(event) => {
                      setInviteCode(event.target.value)
                      setJoinError('')
                    }}
                    placeholder="Enter invitation code"
                    aria-invalid={Boolean(joinError)}
                    aria-describedby={joinError ? 'invite-code-error' : undefined}
                    disabled={joining}
                  />
                  {joinError && (
                    <p className="field-error" id="invite-code-error">{joinError}</p>
                  )}
                  <button className="button button-primary" type="submit" disabled={joining}>
                    {joining ? 'Joining...' : 'Join household'}
                  </button>
                </form>
              </section>
            )}

            {household?.inviteCode && (
              <section className="content-card invite-code-card" aria-labelledby="invite-code-title">
                <p className="card-overline">JOIN YOUR HOUSEHOLD</p>
                <h2 id="invite-code-title">Invitation code</h2>
                <p className="page-subtitle">Share this code with family members you want to invite.</p>
                <div className="invite-code-row">
                  <code>{household.inviteCode}</code>
                  <button className="button button-secondary" type="button" onClick={copyInviteCode}>
                    Copy code
                  </button>
                </div>
                <p className="inline-message" role="status">{copyMessage}</p>
              </section>
            )}
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={Boolean(pendingMemberPromotion)}
        title="Make member an Admin?"
        message={pendingMemberPromotion
          ? `Make ${pendingMemberPromotion.name} an Admin?`
          : ''}
        confirmLabel={actionLoading ? 'Please wait...' : 'Confirm'}
        cancelLabel="Cancel"
        tone="primary"
        onConfirm={confirmPromoteMember}
        onCancel={() => !actionLoading && setPendingMemberPromotion(null)}
      />
      <ConfirmDialog
        open={Boolean(pendingMemberDemotion)}
        title="Make Admin a regular Member?"
        message={pendingMemberDemotion
          ? `Make ${pendingMemberDemotion.name} a regular Member?`
          : ''}
        confirmLabel={actionLoading ? 'Please wait...' : 'Make Member'}
        cancelLabel="Cancel"
        onConfirm={confirmDemoteMember}
        onCancel={() => !actionLoading && setPendingMemberDemotion(null)}
      />
      <ConfirmDialog
        open={Boolean(pendingMemberRemoval)}
        title="Remove household member?"
        message={pendingMemberRemoval
          ? `Remove ${pendingMemberRemoval.name} from this household?`
          : ''}
        confirmLabel={actionLoading ? 'Please wait...' : 'Remove Member'}
        cancelLabel="Cancel"
        onConfirm={confirmRemoveMember}
        onCancel={() => !actionLoading && setPendingMemberRemoval(null)}
      />
    </>
  )
}

export default Household
