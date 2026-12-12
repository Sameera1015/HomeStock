import { useState } from 'react'
import { useStock } from '../context/StockStoreContext.js'
import { useHouseholdName } from '../utils/householdProfile.js'
import { getCurrentUserProfile, getHouseholdAdminEmail } from '../utils/userProfile.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { useToast } from '../context/ToastContext.js'

const emailPattern = /^\S+@\S+\.\S+$/

function createInviteCode() {
  return `HOME-${Math.floor(1000 + Math.random() * 9000)}`
}

function getInitials(name) {
  return name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'HM'
}

function Household() {
  const householdName = useHouseholdName()
  const { members, addMember, promoteMember, removeMember } = useStock()
  const { showToast } = useToast()
  const userProfile = getCurrentUserProfile()
  const normalizedUserEmail = userProfile?.email.toLowerCase()
  const householdAdminEmail = getHouseholdAdminEmail()
  const currentMember = members.find((member) =>
    member.id === 'member-admin'
      ? householdAdminEmail && householdAdminEmail.toLowerCase() === normalizedUserEmail
      : member.email && member.email.toLowerCase() === normalizedUserEmail,
  )
  const currentUserRole = userProfile ? currentMember?.role : null
  const canManageMembers = currentUserRole === 'Admin'
  const displayedMembers = members
  const [inviteCode, setInviteCode] = useState(createInviteCode)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [inviteMessage, setInviteMessage] = useState('')
  const [copyMessage, setCopyMessage] = useState('')
  const [memberMessage, setMemberMessage] = useState('')
  const [pendingMemberRemoval, setPendingMemberRemoval] = useState(null)
  const [pendingMemberPromotion, setPendingMemberPromotion] = useState(null)

  function handleInvite(event) {
    event.preventDefault()
    const normalizedEmail = email.trim()
    if (!normalizedEmail) {
      setError('Enter an email address.')
      setInviteMessage('')
      return
    }
    if (!emailPattern.test(normalizedEmail)) {
      setError('Enter a valid email address.')
      setInviteMessage('')
      return
    }
    if (
      members.some((member) => member.email.toLowerCase() === normalizedEmail.toLowerCase()) ||
      userProfile?.email.toLowerCase() === normalizedEmail.toLowerCase()
    ) {
      setError('This person is already a household member.')
      setInviteMessage('')
      return
    }

    const name = normalizedEmail.split('@')[0]
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' ') || 'New Member'
    addMember({
      name,
      email: normalizedEmail,
      role: 'Member',
      initials: getInitials(name),
      color: 'green',
    })
    setInviteCode(createInviteCode())
    setEmail('')
    setError('')
    setInviteMessage(`Invitation prepared for ${normalizedEmail}.`)
  }

  function handleRemoveMember(member) {
    if (!canManageMembers || member.role !== 'Member') return
    setPendingMemberRemoval(member)
  }

  function handlePromoteMember(member) {
    if (!canManageMembers || member.role !== 'Member') return
    setPendingMemberPromotion(member)
  }

  function confirmPromoteMember() {
    if (!pendingMemberPromotion) return

    const promotedMember = promoteMember(pendingMemberPromotion.id)
    if (promotedMember) {
      showToast(`${promotedMember.name} is now an Admin.`, 'success')
    } else {
      showToast('This member could not be promoted.', 'error')
    }
    setPendingMemberPromotion(null)
  }

  function confirmRemoveMember() {
    if (!pendingMemberRemoval) return

    const removedMember = removeMember(pendingMemberRemoval.id)
    if (removedMember) {
      setMemberMessage(
        `${removedMember.name} was removed from the household list. Account access is not revoked in this frontend-only version.`,
      )
      showToast(`${removedMember.name} was removed from the household.`, 'success')
    } else {
      showToast('This member could not be removed.', 'error')
    }
    setPendingMemberRemoval(null)
  }

  async function copyInviteCode() {
    try {
      await navigator.clipboard.writeText(inviteCode)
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
            setInviteOpen((open) => !open)
            setError('')
            setInviteMessage('')
            setCopyMessage('')
          }}
        >
          <span aria-hidden="true">+</span> Invite family member
        </button>
      </section>

      <section className="household-overview content-card">
        <span className="household-home-icon" aria-hidden="true">⌂</span>
        <div className="household-overview-details">
          <p className="card-overline">HOUSEHOLD</p>
          <h2>{householdName}</h2>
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
            {displayedMembers.map((member) => (
              <article className="member-row" key={member.email}>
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
                {canManageMembers && member.role === 'Member' && (
                  <div className="member-actions">
                    <button
                      className="member-promote-button"
                      type="button"
                      onClick={() => handlePromoteMember(member)}
                      aria-label={`Make ${member.name} an Admin`}
                    >
                      Make Admin
                    </button>
                    <button
                      className="member-remove-button"
                      type="button"
                      onClick={() => handleRemoveMember(member)}
                      aria-label={`Remove ${member.name}`}
                    >
                      Remove Member
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
          {memberMessage && <p className="inline-success member-update-message" role="status">{memberMessage}</p>}
        </section>

        <div className="household-side-column">
          {inviteOpen && (
            <section className="content-card invite-form-card" aria-labelledby="invite-title">
              <div className="section-heading">
                <div>
                  <h2 id="invite-title">Invite family member</h2>
                  <p>Send an invitation to join your household.</p>
                </div>
              </div>
              <form className="invite-form" onSubmit={handleInvite} noValidate>
                <label htmlFor="invite-email">Email address</label>
                <input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                    setInviteMessage('')
                  }}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'invite-email-error' : undefined}
                />
                {error && <p className="field-error" id="invite-email-error">{error}</p>}
                {inviteMessage && <p className="inline-success" role="status">{inviteMessage}</p>}
                <button className="button button-primary" type="submit">Prepare invitation</button>
              </form>
            </section>
          )}

          <section className="content-card invite-code-card" aria-labelledby="invite-code-title">
            <p className="card-overline">JOIN YOUR HOUSEHOLD</p>
            <h2 id="invite-code-title">Invitation code</h2>
            <p className="page-subtitle">Share this code with family members you want to invite.</p>
            <div className="invite-code-row">
              <code>{inviteCode}</code>
              <button className="button button-secondary" type="button" onClick={copyInviteCode}>
                Copy code
              </button>
            </div>
            <p className="inline-message" role="status">{copyMessage}</p>
          </section>
        </div>
      </div>
      </div>
      <ConfirmDialog
        open={Boolean(pendingMemberPromotion)}
        title="Make member an Admin?"
        message={pendingMemberPromotion
          ? `Make ${pendingMemberPromotion.name} an Admin?`
          : ''}
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        tone="primary"
        onConfirm={confirmPromoteMember}
        onCancel={() => setPendingMemberPromotion(null)}
      />
      <ConfirmDialog
        open={Boolean(pendingMemberRemoval)}
        title="Remove household member?"
        message={pendingMemberRemoval
          ? `Remove ${pendingMemberRemoval.name} from this household?`
          : ''}
        confirmLabel="Remove Member"
        cancelLabel="Cancel"
        onConfirm={confirmRemoveMember}
        onCancel={() => setPendingMemberRemoval(null)}
      />
    </>
  )
}

export default Household
