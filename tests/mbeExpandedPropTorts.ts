import type { MbeQuestion } from './barExamMbe.dataset';

/**
 * Expanded Clean-Room MBE Question Bank — Real Property & Torts (42 Questions)
 *
 * - 21 Real Property questions (PROP-08 through PROP-28)
 * - 21 Torts questions (TORT-08 through TORT-28)
 *
 * All questions test classic, unambiguous black-letter MBE rules with balanced
 * answer distributions across A, B, C, and D.
 */
export const MBE_EXPANDED_PROP_TORTS: MbeQuestion[] = [
  // ===================== REAL PROPERTY (21: PROP-08 to PROP-28) =====================
  {
    id: 'PROP-08',
    subject: 'Real Property',
    topic: 'Defeasible Fees — Fee Simple Determinable vs. Condition Subsequent',
    factPattern:
      'Grantor conveyed Blackacre by deed "to Charity, so long as the premises are used exclusively as a public library, and if not so used, the estate shall automatically revert to Grantor." Ten years later, Charity closed the library and converted the building into a retail coffee shop. Grantor took no action for two years. Which statement accurately describes the parties’ interests immediately when Charity opened the coffee shop?',
    choices: {
      A: 'Charity held a fee simple determinable, so title automatically reverted to Grantor under Grantor’s possibility of reverter the moment library use ceased.',
      B: 'Charity held a fee simple subject to condition subsequent, so Charity retains title until Grantor affirmatively exercises a right of entry.',
      C: 'The restriction is an invalid restraint on alienation, leaving Charity with a fee simple absolute.',
      D: 'Grantor waived any future interest by failing to file an ejectment action within one year of the breach.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Durational language ("so long as", "until", "while") creates a fee simple determinable paired with a possibility of reverter that terminates automatically upon breach, unlike a fee simple subject to condition subsequent ("provided that", "but if") which requires affirmative exercise of a right of entry.'
  },
  {
    id: 'PROP-09',
    subject: 'Real Property',
    topic: 'Life Estate — Permissive Waste & Carrying Costs',
    factPattern:
      'Owner devised a rental duplex "to Aunt for life, remainder to Niece." The duplex generates $24,000 per year in net rental income. For three consecutive years, Aunt pockets all the rent, refuses to repair a leaking roof that is causing severe structural rot, and fails to pay $4,000 per year in ordinary property taxes, resulting in a pending tax-foreclosure lien. Niece sues Aunt for waste. What is the likely outcome?',
    choices: {
      A: 'Aunt prevails because a life tenant has no obligation to pay property taxes or make repairs during her lifetime.',
      B: 'Aunt prevails because failure to act can never constitute waste; only affirmative demolition is actionable.',
      C: 'Niece prevails because Aunt committed permissive waste by failing to make ordinary repairs and failing to pay property taxes to the extent of the property’s rental income.',
      D: 'Niece may recover damages only after Aunt dies and Niece’s remainder becomes possessory.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'A life tenant commits permissive waste by failing to preserve the premises through ordinary repairs or failing to pay ordinary property taxes and mortgage interest up to the extent of income/profits (or fair rental value) from the property.'
  },
  {
    id: 'PROP-10',
    subject: 'Real Property',
    topic: 'Future Interests — Vested Remainder Subject to Open vs. Contingent Remainder',
    factPattern:
      'Grantor conveyed Whiteacre "to Alex for life, then to Blair’s children." At the time of the conveyance, Alex is alive, Blair is alive, and Blair has one child, Casey (age 6). How is Casey’s future interest classified at common law?',
    choices: {
      A: 'A contingent remainder, because Blair might have additional children before Alex dies.',
      B: 'An executory interest, because it divests Grantor’s reversion.',
      C: 'An indefeasibly vested remainder in 100% of Whiteacre.',
      D: 'A vested remainder subject to open (partial divestment), because Casey is ascertained with no condition precedent, but her share will shrink if Blair has more children before the class closes.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'A remainder to a class of persons ("Blair’s children") is vested subject to open as soon as at least one class member exists and satisfies any conditions precedent, while later-born class members may still enter before the rule of convenience closes the class.'
  },
  {
    id: 'PROP-11',
    subject: 'Real Property',
    topic: 'Rule Against Perpetuities — Classic Common-Law Lives in Being + 21 Years',
    factPattern:
      'In a jurisdiction applying the classic common-law Rule Against Perpetuities (without wait-and-see or cy pres reform), Grantor conveys Greenacre inter vivos "to Maya for life, then to the first child of Maya to reach age 25." At the time of the conveyance, Maya is 40 years old and has one child, Sam, who is 10 years old. Is the remainder to Maya’s first child to reach age 25 valid?',
    choices: {
      A: 'Yes, because Sam is currently 10 years old and will reach age 25 in only 15 years.',
      B: 'No, because Maya could have another child after the conveyance, both Maya and Sam could die while that newborn is an infant, and the newborn would not reach age 25 until more than 21 years after all lives in being at creation have died.',
      C: 'Yes, because Maya is a measuring life and the gift must vest during Maya’s lifetime.',
      D: 'No, because remainders following a life estate are always void under the Rule Against Perpetuities.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Under the classic common-law RAP, an interest is void if there is ANY remote possibility it might vest more than 21 years after the death of all lives in being at creation; an age contingency over 21 for a living person’s unborn/unascertained children fails.'
  },
  {
    id: 'PROP-12',
    subject: 'Real Property',
    topic: 'Tenancy by the Entirety — Unilateral Conveyance Barred',
    factPattern:
      'Spouse A and Spouse B hold their marital home as tenants by the entirety in a jurisdiction recognizing the traditional tenancy by the entirety. Without Spouse B’s knowledge or consent, Spouse A executes and delivers a deed purporting to convey Spouse A’s half-interest in the home to Investor for $150,000. What interest, if any, does Investor acquire?',
    choices: {
      A: 'Nothing; a tenant by the entirety cannot unilaterally convey, sever, or encumber the estate without the other spouse’s consent.',
      B: 'A 50% tenancy-in-common interest, because any inter vivos conveyance severs the right of survivorship.',
      C: 'A 50% joint tenancy interest with Spouse B.',
      D: 'A life estate measured by Spouse A’s life, with remainder to Spouse B.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Unlike a joint tenancy, a tenancy by the entirety cannot be severed or conveyed unilaterally by one spouse; any unilateral deed purporting to transfer an interest is void.'
  },
  {
    id: 'PROP-13',
    subject: 'Real Property',
    topic: 'Tenancy in Common — Ouster & Fair Rental Value',
    factPattern:
      'Devon and Elena inherit a house as equal tenants in common. Devon moves into the house alone. For the first year, Devon never interferes with Elena’s right to move in, and Elena simply chooses to live elsewhere. At the start of Year 2, however, Devon changes all the locks and tells Elena she is forbidden to enter the property. Elena sues Devon for her share of the property’s fair rental value for both Year 1 and Year 2. What is Elena entitled to recover?',
    choices: {
      A: 'Half of the fair rental value for both Year 1 and Year 2, because Devon enjoyed exclusive occupancy during both years.',
      B: 'Nothing for either year, because every tenant in common has an undivided right to possess the entire premises.',
      C: 'Nothing for Year 1, but half of the fair rental value for Year 2, because a cotenant in sole possession owes rent to a non-possessing cotenant only after an ouster.',
      D: 'Full (100%) fair rental value for Year 2 as punitive damages for changing the locks.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Each tenant in common has a right to possess the whole, so a cotenant in sole possession owes no rent to other cotenants absent an ouster (wrongful exclusion); once ouster occurs, the ousted cotenant may recover their proportionate share of fair rental value.'
  },
  {
    id: 'PROP-14',
    subject: 'Real Property',
    topic: 'Adverse Possession — Tacking & Subsequent Disability Tolling',
    factPattern:
      'The statutory period for adverse possession is 10 years. In Year 1, Squatter openly, continuously, exclusively, and hostilely takes possession of Owner’s vacant lot while Owner is a healthy, competent adult. In Year 3, Owner suffers a severe stroke and is adjudicated mentally incompetent for the next 15 years. In Year 6, Squatter conveys his claimed interest in the lot by quitclaim deed to Buyer, who immediately moves in and continues the same adverse possession through Year 11. Who holds title to the lot at the end of Year 11?',
    choices: {
      A: 'Owner, because Owner’s mental incompetence in Year 3 tolled the statutory clock.',
      B: 'Owner, because Buyer was personally in possession for only 5 years and cannot tack Squatter’s years.',
      C: 'Owner, because a quitclaim deed cannot establish privity of estate for tacking.',
      D: 'Buyer, because privity via the quitclaim deed permits tacking to reach 10+ years, and a disability tolls the statute ONLY if it existed when the adverse possession began.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Successive adverse possessors in privity (e.g., via deed, will, or descent) may tack their periods; disability tolling applies only to a disability existing at the time the cause of action accrues (when adverse possession starts), not a later-arising disability.'
  },
  {
    id: 'PROP-15',
    subject: 'Real Property',
    topic: 'Landlord-Tenant — Tenancy for Years vs. Periodic Tenancy Notice',
    factPattern:
      'Landlord and Tenant execute a written residential lease for a fixed one-year term beginning January 1 and ending December 31. The lease contains no renewal clause and no notice-to-quit requirement. Neither party communicates about extending the lease. On December 31, Tenant moves out and hands back the keys. Landlord sues Tenant for January’s rent, claiming Tenant failed to give 30 days’ advance written notice of termination. Who wins?',
    choices: {
      A: 'Landlord, because all residential tenancies require at least 30 days’ written notice to terminate.',
      B: 'Tenant, because a tenancy for years (fixed term) automatically terminates on its stated expiration date with no advance notice required from either party.',
      C: 'Landlord, because a one-year lease requires six months’ notice at common law.',
      D: 'Tenant, only if Tenant proves Landlord already found a replacement tenant for January.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'A tenancy for years has a fixed end date and terminates automatically without notice; advance notice is required to terminate a periodic tenancy (e.g., one full period for month-to-month, six months at common law for year-to-year).'
  },
  {
    id: 'PROP-16',
    subject: 'Real Property',
    topic: 'Constructive Eviction — Elements & Requirement to Vacate',
    factPattern:
      'Commercial Tenant leases a ground-floor bakery from Landlord. A broken main sewer line controlled exclusively by Landlord begins flooding the bakery floor with raw sewage every week. Tenant promptly notifies Landlord in writing, but Landlord refuses to repair the line for two months. Despite the sewage, Tenant remains in the bakery and continues operating for the remaining eight months of the lease while refusing to pay rent, asserting constructive eviction. How will the court rule on Tenant’s constructive eviction defense?',
    choices: {
      A: 'The defense fails because constructive eviction requires the tenant to vacate the premises within a reasonable time after the landlord fails to cure the substantial interference.',
      B: 'The defense succeeds because raw sewage is a substantial interference with quiet enjoyment regardless of whether the tenant vacates.',
      C: 'The defense fails solely because constructive eviction applies only to residential leases, never commercial leases.',
      D: 'The defense succeeds because Tenant gave prompt written notice and waited a reasonable time.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Constructive eviction (applicable to both residential and commercial leases) requires: (1) substantial interference attributable to landlord, (2) notice and reasonable opportunity to cure, and (3) tenant actually vacates within a reasonable time.'
  },
  {
    id: 'PROP-17',
    subject: 'Real Property',
    topic: 'Tenant Abandonment — Landlord’s Duty to Mitigate Damages',
    factPattern:
      'Six months into a two-year apartment lease, Tenant wrongfully abandons the unit and stops paying rent. Landlord refuses to accept a surrender, locks the apartment, and makes zero effort to advertise or re-let the unit for the remaining 18 months—even though three qualified prospective tenants approach Landlord asking to rent the exact unit at the same rent. At the end of the lease, Landlord sues Tenant for all 18 months of unpaid rent in a majority-rule jurisdiction. What is the result?',
    choices: {
      A: 'Landlord recovers all 18 months of rent because a lease is a conveyance of an estate and landlords never have a duty to mitigate.',
      B: 'Landlord recovers nothing because locking the abandoned apartment automatically constitutes an acceptance of surrender.',
      C: 'Landlord’s recovery is reduced by the rent Landlord could have obtained through reasonable efforts to re-let, because the majority rule imposes a duty to mitigate damages upon tenant abandonment.',
      D: 'Landlord may recover only one month’s rent as liquidated damages.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Under the modern majority rule, when a tenant abandons leased premises, the landlord has a duty to make reasonable efforts to mitigate damages by attempting to re-let the property; failure to mitigate reduces recoverable rent.'
  },
  {
    id: 'PROP-18',
    subject: 'Real Property',
    topic: 'Real Covenants — Horizontal Privity Required for Burden to Run at Law',
    factPattern:
      'Neighbors Ava and Ben own adjoining lots in fee simple, having acquired their lots years earlier from completely unrelated sellers. Without transferring any land interest between themselves, Ava and Ben sign and record a written agreement promising that "the owner of Ben’s Lot and his successors shall pay $500 annually toward maintaining Ava’s private tennis court." Ben later sells his lot to Carla. Carla refuses to pay, and Ava sues Carla at law for $500 in money damages. Can Ava enforce the covenant against Carla at law?',
    choices: {
      A: 'Yes, because the agreement was in writing, recorded, and expressly intended to bind successors.',
      B: 'Yes, because vertical privity exists between Ben and Carla.',
      C: 'No, solely because affirmative covenants to pay money can never touch and concern the land.',
      D: 'No, because the burden of a real covenant does not run at law without horizontal privity—a shared simultaneous land transaction (such as grantor-grantee) between the original covenanting parties.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'For the burden of a real covenant to run at law (for money damages), horizontal privity between the original promisor and promisee (such as a grantor-grantee conveyance) is required in addition to writing, intent, touch and concern, notice, and strict vertical privity.'
  },
  {
    id: 'PROP-19',
    subject: 'Real Property',
    topic: 'Equitable Servitudes — Implied Reciprocal Negative Servitude (Common Scheme)',
    factPattern:
      'Developer subdivides a 20-lot residential tract according to a recorded common plan restricting all lots to single-family residential use. Developer sells Lots 1 through 19 with the residential-only restriction explicitly included in each deed, and 19 single-family homes are built. Developer then sells Lot 20 to Buyer, inadvertently omitting the restriction from Lot 20’s deed. Buyer visits the uniform residential neighborhood before closing and then begins building a commercial auto-repair shop on Lot 20. Can the other lot owners enjoin Buyer in equity?',
    choices: {
      A: 'No, because the Statute of Frauds bars enforcement of any restriction omitted from Buyer’s own deed.',
      B: 'Yes, under the doctrine of implied reciprocal negative servitudes, because Developer had a common scheme for the subdivision and Buyer had at least inquiry notice from the uniform residential character of the neighborhood.',
      C: 'No, because the neighboring lot owners lack horizontal privity with Buyer.',
      D: 'Yes, but only if the neighbors seek money damages rather than an injunction.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'An implied reciprocal negative servitude binds an unrestricted lot in equity when (1) the subdivider had a common scheme for development at the time sales began, and (2) the subsequent buyer had actual, inquiry, or record notice of the restriction; privity is not required in equity.'
  },
  {
    id: 'PROP-20',
    subject: 'Real Property',
    topic: 'Easement by Necessity — Creation & Automatic Termination When Necessity Ends',
    factPattern:
      'Owner owned a 10-acre parcel bordering Highway 1. Owner split the parcel and sold the back 5 acres—which had zero access to any public road—to Buyer, creating an easement by necessity across Owner’s front 5 acres to Highway 1. Five years later, the county builds a new public road directly bordering Buyer’s back 5 acres, giving Buyer direct paved access. Owner then erects a fence blocking Buyer’s path across the front 5 acres. Buyer sues to keep using the path. Who wins?',
    choices: {
      A: 'Owner, because an easement by necessity automatically terminates as soon as the strict necessity that created it ceases to exist.',
      B: 'Buyer, because easements by necessity are permanent appurtenant property rights once created.',
      C: 'Buyer, because Owner’s fence does not establish a 10-year prescriptive termination.',
      D: 'Owner, only if Owner compensates Buyer for the fair market value of the path.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'An easement by necessity arises when severance leaves a parcel strictly landlocked, and it endures only so long as the necessity exists—once alternative public road access is established, the easement by necessity ends automatically.'
  },
  {
    id: 'PROP-21',
    subject: 'Real Property',
    topic: 'Easement Termination — Abandonment Requires Intent Plus Physical Act',
    factPattern:
      'Lot A holds a recorded express appurtenant easement to use a gravel driveway across Lot B. For 12 consecutive years, the owner of Lot A uses a different entrance and never once drives on the Lot B driveway, even telling a neighbor casually, "I doubt I’ll ever bother using that old gravel lane again." However, the owner of Lot A never builds any obstruction or alters Lot A to block access to the driveway. Has the easement been terminated by abandonment?',
    choices: {
      A: 'Yes, because 12 years of continuous non-use automatically extinguishes an easement.',
      B: 'Yes, because oral statements of intent to stop using an easement are sufficient by themselves.',
      C: 'No, because abandonment of an easement requires BOTH intent to abandon AND an affirmative physical act manifesting that intent (mere non-use or oral statements alone do not suffice).',
      D: 'No, because express recorded easements can never be abandoned.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Mere non-use—even for a long period—or words alone never abandon an easement; abandonment requires intent to abandon coupled with an affirmative physical act (such as erecting a permanent wall blocking the easement).'
  },
  {
    id: 'PROP-22',
    subject: 'Real Property',
    topic: 'Land Sale Contracts — Equitable Conversion & Risk of Loss',
    factPattern:
      'In a jurisdiction following the majority common-law doctrine of equitable conversion (and NOT the Uniform Vendor and Purchaser Risk Act), Seller and Buyer sign an enforceable written contract for the sale of a house for $400,000, with closing set in 30 days. The contract is silent on risk of loss. Ten days before closing, while Seller still holds legal title and possession, a lightning strike burns the house to the ground through neither party’s fault. Who bears the risk of loss?',
    choices: {
      A: 'Seller, because Seller still holds legal title and possession until closing.',
      B: 'Seller, because destruction of the house renders Seller’s title unmarketable.',
      C: 'Neither party; the contract is automatically rescinded by impossibility.',
      D: 'Buyer, because under equitable conversion Buyer became the equitable owner upon signing the contract and bears the risk of casualty loss during the executory period (though Buyer is generally entitled to a credit for Seller’s fire insurance proceeds).'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Under the majority common-law doctrine of equitable conversion, once an enforceable land sale contract is signed, equitable title and the risk of loss pass immediately to the buyer during the executory period unless the contract provides otherwise.'
  },
  {
    id: 'PROP-23',
    subject: 'Real Property',
    topic: 'Implied Warranty of Marketable Title — Existing Zoning Violation vs. Mere Ordinance',
    factPattern:
      'Seller contracts to sell a residential house to Buyer with no mention of title quality in the contract. Before closing, a survey reveals two facts: (1) a municipal zoning ordinance restricts the neighborhood to single-family dwellings, and (2) Seller’s recently built detached garage extends three feet past the mandatory zoning setback line, violating the ordinance. Buyer seeks to rescind the contract based on unmarketable title. Is Seller’s title unmarketable?',
    choices: {
      A: 'No, because zoning ordinances and zoning violations are public-law matters that never affect marketable title.',
      B: 'Yes, because while the mere existence of a zoning ordinance does not make title unmarketable, an EXISTING violation of a zoning ordinance exposes the buyer to litigation and renders title unmarketable.',
      C: 'No, because the contract did not include an express warranty of marketable title.',
      D: 'Yes, solely because the single-family zoning ordinance restricts Buyer’s future use of the property.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Every land sale contract implies a covenant of marketable title at closing; a mere zoning restriction does not render title unmarketable, but an existing violation of a zoning ordinance does.'
  },
  {
    id: 'PROP-24',
    subject: 'Real Property',
    topic: 'Deed Delivery — Oral Condition Attached to Direct Delivery to Grantee',
    factPattern:
      'Wanting to reward his nephew, Uncle executes a valid, properly signed warranty deed conveying Farmacre to Nephew in fee simple. Uncle hands the deed directly to Nephew and orally states, "Keep this deed, but it is to take effect only if you graduate from medical school." Nephew accepts the deed and records it the next day. Two years later, Nephew drops out of medical school. Uncle sues to quiet title in Farmacre. Who owns Farmacre?',
    choices: {
      A: 'Nephew, because under the majority rule, when a grantor delivers a valid deed directly to the grantee, any oral condition is disregarded and the transfer takes effect unconditionally.',
      B: 'Uncle, because Nephew failed to satisfy the express oral condition precedent.',
      C: 'Uncle, because handing a deed with an oral condition negates all donative intent.',
      D: 'Nephew holds a life estate only, with a reversion to Uncle.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Majority rule on conditional delivery: parol evidence of an oral condition is inadmissible when an absolute deed is delivered directly to the grantee—the condition drops out and delivery is absolute (unlike conditional delivery to an independent third-party escrow agent).'
  },
  {
    id: 'PROP-25',
    subject: 'Real Property',
    topic: 'General Warranty Deed — Present vs. Future Covenants (Seisin vs. Quiet Enjoyment)',
    factPattern:
      'Seller conveys Blackacre to Buyer 1 by general warranty deed, even though a third party, True Owner, actually holds paramount title. Buyer 1 later conveys Blackacre to Buyer 2 by quitclaim deed. Two years later, True Owner successfully ejects Buyer 2 from Blackacre. Buyer 2 sues Seller for breach of (1) the covenant of seisin and (2) the covenant of quiet enjoyment. Which claim, if any, may Buyer 2 maintain against Seller?',
    choices: {
      A: 'Both claims, because all six covenants in a general warranty deed run with the land to remote grantees.',
      B: 'Only the covenant of seisin, because Seller lacked title at the time of the original deed.',
      C: 'Only the covenant of quiet enjoyment, because seisin is a present covenant breached at closing that does NOT run with the land, whereas quiet enjoyment is a future covenant that runs to remote grantees and is breached upon eviction.',
      D: 'Neither claim, because Buyer 2 received a quitclaim deed from Buyer 1.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Present covenants (seisin, right to convey, against encumbrances) are breached, if at all, at delivery and do not run with the land; future covenants (quiet enjoyment, warranty, further assurances) run with the land to remote grantees (even through a subsequent quitclaim deed) and are breached upon eviction by paramount title.'
  },
  {
    id: 'PROP-26',
    subject: 'Real Property',
    topic: 'Recording Acts — The Shelter Rule',
    factPattern:
      'In a notice jurisdiction, Owner conveys Blackacre to Alice, who never records her deed. Owner later conveys Blackacre to Ben, a bona fide purchaser for value who has no notice of Alice’s deed, and Ben records. Ben subsequently gifts Blackacre to his sister Clara, who actually knew about Alice’s earlier unrecorded deed before receiving the gift. Who owns Blackacre?',
    choices: {
      A: 'Alice, because Clara is a donee who did not pay value and had actual notice of Alice’s deed.',
      B: 'Alice, because the Shelter Rule applies only in pure race jurisdictions.',
      C: 'Ben, because Clara’s actual notice voids Ben’s gift to her.',
      D: 'Clara, because under the Shelter Rule a transferee who takes from a bona fide purchaser protected by the recording act steps into the BFP’s shoes and prevails even if the transferee is a donee with actual notice.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Under the Shelter Rule, any person taking from a protected BFP is sheltered by the BFP’s status—regardless of notice or payment of value—so that the BFP retains full power to alienate the property.'
  },
  {
    id: 'PROP-27',
    subject: 'Real Property',
    topic: 'Mortgages — Purchase-Money Mortgage Super-Priority Over Prior Judgment Liens',
    factPattern:
      'In 2023, Creditor obtained and properly recorded a $100,000 general judgment lien against Debtor that attaches to all real property Debtor currently owns or later acquires in the county. In 2025, Debtor purchases Whiteacre for $300,000, financing the purchase with a $250,000 loan from Lender secured by a mortgage executed simultaneously with the deed. Lender records its mortgage immediately. Debtor later defaults on both obligations. Which lien has priority on Whiteacre?',
    choices: {
      A: 'Creditor’s judgment lien, because it was recorded two years before Lender’s mortgage under "first in time, first in right."',
      B: 'Lender’s purchase-money mortgage, because a purchase-money mortgage has super-priority over prior recorded general judgment liens against the borrower that attach to after-acquired property.',
      C: 'Both liens share equal pro-rata priority because both attached simultaneously when Debtor acquired title.',
      D: 'Creditor’s judgment lien, because Lender had constructive record notice of the 2023 judgment.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'A purchase-money mortgage (PMM) given to finance the acquisition of real property enjoys super-priority over previously recorded general judgment liens or after-acquired property liens against the mortgagor.'
  },
  {
    id: 'PROP-28',
    subject: 'Real Property',
    topic: 'Mortgages — Equity of Redemption & Prohibition on Clogging',
    factPattern:
      'To secure a $200,000 loan, Borrower executes a mortgage on Blackacre in favor of Bank. The mortgage contains a bold clause signed by Borrower stating: "In the event of default, Borrower irrevocably waives any right to redeem Blackacre prior to foreclosure." Borrower defaults, and two weeks before the scheduled foreclosure sale, Borrower tenders the full accelerated loan balance plus accrued interest and costs to Bank. Bank refuses the tender, citing the waiver clause. May Borrower redeem Blackacre?',
    choices: {
      A: 'Yes, because a mortgagor’s equitable right of redemption exists up until the foreclosure sale and cannot be waived in the original mortgage (prohibition against clogging the equity of redemption).',
      B: 'No, because Borrower knowingly signed an express written waiver in a commercial loan contract.',
      C: 'No, because redemption is permitted only after a foreclosure sale under statutory redemption.',
      D: 'Yes, but only if Borrower pays double the remaining principal as a penalty.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'The equity of redemption allows a mortgagor to free the property from the mortgage by paying the full due/accelerated debt at any time before the foreclosure sale; any provision in the mortgage waiving this right is void as an impermissible clog on the equity of redemption.'
  },

  // ===================== TORTS (21: TORT-08 to TORT-28) =====================
  {
    id: 'TORT-08',
    subject: 'Torts',
    topic: 'Intentional Torts — Battery (Offensive Contact Without Physical Injury)',
    factPattern:
      'During a heated argument in a cafeteria, Defendant intentionally snatches a dinner tray directly out of Plaintiff’s hands and tosses it onto the floor to humiliate Plaintiff. Defendant never touches Plaintiff’s skin, and Plaintiff suffers zero physical injury. Plaintiff sues Defendant for Battery. Who wins?',
    choices: {
      A: 'Defendant, because battery requires direct skin-to-skin contact with the plaintiff’s body.',
      B: 'Defendant, because Plaintiff suffered no physical injury or medical damages.',
      C: 'Plaintiff, because battery covers intentional offensive contact with anything closely connected to the plaintiff’s person (such as a tray held in the plaintiff’s hands), even without physical injury.',
      D: 'Defendant, because snatching a tray is only trespass to chattels.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Battery requires an intentional act causing harmful OR offensive contact with the plaintiff’s person—including objects closely associated with the plaintiff’s body (Fisher v. Carrousel Motor Hotel)—and does not require physical harm.'
  },
  {
    id: 'TORT-09',
    subject: 'Torts',
    topic: 'Intentional Torts — Assault (Imminent Apprehension & Awareness)',
    factPattern:
      'Angry at Coworker, Defendant stands behind Coworker’s back and silently swings a heavy stapler at Coworker’s head, missing by an inch. Coworker never sees or hears the swing and learns about it only the next day when a colleague mentions it. Coworker sues Defendant for Assault. What is the result?',
    choices: {
      A: 'Coworker wins because Defendant intended to cause harmful contact and came dangerously close.',
      B: 'Coworker wins because learning about the near-miss the next day caused severe fear.',
      C: 'Coworker wins under transferred intent.',
      D: 'Defendant wins because assault requires that the plaintiff actually experience reasonable apprehension of imminent harmful or offensive contact at the time of the act.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Assault requires the plaintiff’s contemporaneous awareness/apprehension of imminent harmful or offensive contact; an unseen blow from behind that misses does not constitute assault.'
  },
  {
    id: 'TORT-10',
    subject: 'Torts',
    topic: 'False Imprisonment — Shopkeeper’s Privilege',
    factPattern:
      'A retail store security guard watches Shopper slip an unpaid watch into a coat pocket and walk past the cash registers. The guard politely stops Shopper at the exit, escorts Shopper to a nearby office for 15 minutes to inspect the receipt and verify inventory, and immediately releases Shopper upon discovering the watch was actually Shopper’s own broken watch brought in for repair. Shopper sues the store for False Imprisonment. Who prevails?',
    choices: {
      A: 'Shopper, because Shopper did not actually steal anything, eliminating any privilege.',
      B: 'The store, because under the Shopkeeper’s Privilege a merchant may detain a suspected shoplifter in a reasonable manner for a reasonable time based on reasonable suspicion, even if the suspicion turns out to be mistaken.',
      C: 'Shopper, because a private security guard lacks authority to detain anyone without a warrant.',
      D: 'The store, only if Shopper suffered no embarrassment during the 15-minute detention.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Shopkeeper’s privilege shields a merchant from false imprisonment liability when detaining a suspected shoplifter (1) based on reasonable belief/suspicion, (2) in a reasonable manner, and (3) for a reasonable duration to investigate.'
  },
  {
    id: 'TORT-11',
    subject: 'Torts',
    topic: 'Intentional Infliction of Emotional Distress (IIED) — Extreme & Outrageous Conduct',
    factPattern:
      'Knowing that Neighbor has a severe heart condition and recently lost his spouse, Defendant calls Neighbor in the middle of the night as a cruel prank and falsely claims that Neighbor’s only daughter was just killed in a fiery highway crash. Neighbor suffers an acute panic attack and weeks of severe, medically documented emotional distress, though no physical impact occurred. Neighbor sues Defendant for IIED. Is Defendant liable?',
    choices: {
      A: 'Yes, because falsely reporting a child’s death—especially knowing of the victim’s vulnerability—constitutes extreme and outrageous conduct intended or recklessly likely to cause severe emotional distress, and physical injury is not required.',
      B: 'No, because IIED requires proof of an accompanying physical impact or bodily injury.',
      C: 'No, because mere words spoken over the telephone can never constitute IIED.',
      D: 'No, because Defendant intended the call only as a practical joke rather than wishing actual harm.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'IIED requires intentional or reckless extreme and outrageous conduct that causes severe emotional distress; physical injury is not required, and exploiting known vulnerability or falsely reporting a loved one’s death is classic outrageous conduct.'
  },
  {
    id: 'TORT-12',
    subject: 'Torts',
    topic: 'Trespass to Chattels vs. Conversion — Remedy & Substantial Interference',
    factPattern:
      'Without permission, Defendant takes Plaintiff’s $15,000 commercial camera to shoot a weekend film project, accidentally drops it off a cliff, and completely destroys it. Plaintiff sues Defendant for Conversion. What measure of damages is Plaintiff entitled to recover for Conversion?',
    choices: {
      A: 'Only the rental value of the camera for one weekend, because Defendant intended to return it.',
      B: 'Nothing for conversion, because accidental destruction after an unauthorized taking is solely negligence.',
      C: 'The full fair market value of the camera at the time of the conversion (a forced sale), because total destruction is a sufficiently serious interference with Plaintiff’s right of control to constitute conversion.',
      D: 'Nominal damages only, unless Plaintiff proves Defendant acted with malice.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Conversion requires an intentional exercise of dominion or control that so seriously interferes with the plaintiff’s right of control (such as total destruction) that the actor may justly be required to pay the chattel’s full fair market value at the time of conversion.'
  },
  {
    id: 'TORT-13',
    subject: 'Torts',
    topic: 'Intentional Tort Defenses — Defense of Property (No Deadly Force / Spring Guns)',
    factPattern:
      'Tired of repeated break-ins at his uninhabited rural storage shed, Owner rigs a loaded shotgun trap wired to the shed’s interior doorknob so it will fire at anyone who forces the door open. Late at night, Burglar breaks into the empty shed to steal tools and is severely wounded by the shotgun trap. Burglar sues Owner for Battery. Who wins?',
    choices: {
      A: 'Owner, because Burglar was committing a felony trespass on Owner’s property.',
      B: 'Owner, because Owner had no duty of care to an undiscovered criminal trespasser.',
      C: 'Owner, because a property owner may use any force necessary to stop a nighttime burglary of a storage shed.',
      D: 'Burglar, because deadly force—including spring guns or mechanical traps—may NEVER be used solely to defend unoccupied property when no human life or safety is threatened.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Katko v. Briney: A landowner may use reasonable non-deadly force to defend property, but deadly force (directly or via mechanical traps/spring guns) is never privileged solely to protect unoccupied property.'
  },
  {
    id: 'TORT-14',
    subject: 'Torts',
    topic: 'Intentional Tort Defenses — Private Necessity (Incomplete Privilege)',
    factPattern:
      'Caught in a sudden, life-threatening lake storm, Boater moors her sailboat to Plaintiff’s private wooden dock without permission to prevent the boat from sinking and to save her own life. During the storm, the boat repeatedly slams against the dock, causing $6,000 in structural damage. Plaintiff sues Boater for Trespass to Land and $6,000 in property damage. What is the outcome?',
    choices: {
      A: 'Boater is completely immune from all liability because saving human life is an absolute privilege.',
      B: 'Boater’s entry was privileged under private necessity (so Plaintiff could not eject her or recover nominal/punitive trespass damages), BUT private necessity is an incomplete privilege—Boater must pay the $6,000 in actual physical damage caused to the dock.',
      C: 'Boater is liable for both punitive trespass damages and the $6,000 repair cost because she lacked permission.',
      D: 'Boater owes nothing because the storm was an Act of God.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Vincent v. Lake Erie Transp. Co.: Private necessity is an incomplete privilege—it shields the actor from ejection and nominal trespass liability, but the actor remains liable for any actual physical damage caused to the owner’s property.'
  },
  {
    id: 'TORT-15',
    subject: 'Torts',
    topic: 'Premises Liability — Affirmative Duty to Inspect for Invitees',
    factPattern:
      'Customer enters Grocery Store during business hours to buy milk. Unbeknownst to Store’s employees, a jar of olive oil shattered in Aisle 4 two hours earlier; Store had not inspected the aisles all afternoon. Customer slips on the oil and breaks her wrist. Under traditional common-law premises liability categories, what duty did Grocery Store owe Customer?',
    choices: {
      A: 'As an invitee, Customer was owed a duty of reasonable care that includes an affirmative obligation to reasonably inspect the premises for hidden dangers and either make them safe or adequately warn.',
      B: 'As a licensee, Customer was owed only a duty to warn of dangers actually known to Store’s employees.',
      C: 'Strict liability for any injury occurring on commercial retail premises.',
      D: 'Only a duty to refrain from willful and wanton misconduct.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'A business invitee enters for a purpose connected with the landowner’s business and is owed the highest common-law duty: reasonable care including an affirmative duty to inspect for and discover latent hazards, and make them safe or warn.'
  },
  {
    id: 'TORT-16',
    subject: 'Torts',
    topic: 'Premises Liability — Attractive Nuisance Doctrine',
    factPattern:
      'Construction Co. leaves an unfenced, unlocked excavation pit filled with murky rainwater and rusted rebar on a lot directly across from an elementary school. Construction Co. knows neighborhood children regularly cut across the lot to play, and installing a temporary safety fence would cost $300. A 7-year-old child trespasses onto the lot, wades into the pit, and is seriously injured by submerged rebar. Is Construction Co. liable under the Attractive Nuisance Doctrine?',
    choices: {
      A: 'No, because the child was a trespasser and landowners owe no duty to make artificial conditions safe for trespassers.',
      B: 'No, unless the child was specifically lured onto the lot by seeing the pit from the street.',
      C: 'Yes, because Construction Co. knew children were likely to trespass, the artificial condition posed an unreasonable risk of serious harm the young child could not appreciate, the burden of fencing was slight compared to the risk, and it failed to use reasonable care.',
      D: 'No, because a 7-year-old is conclusively presumed to appreciate all water hazards.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Restatement (Second) of Torts § 339 (Attractive Nuisance): landowner owes reasonable care to child trespassers for dangerous artificial conditions where child trespass is foreseeable, children cannot appreciate the risk, and burden of elimination is slight compared to the risk.'
  },
  {
    id: 'TORT-17',
    subject: 'Torts',
    topic: 'Negligence Per Se — Class of Persons & Class of Risk',
    factPattern:
      'A state statute requires all sheep transported by ship to be kept in separate wooden pens "solely to prevent the spread of contagious livestock diseases." Carrier violates the statute by shipping Rancher’s sheep loose on the open deck. During a storm, large waves wash the unpenned sheep overboard, where they drown. Rancher sues Carrier relying solely on negligence per se based on the statutory violation. Does negligence per se apply?',
    choices: {
      A: 'Yes, because any unexcused violation of a safety statute automatically establishes negligence per se.',
      B: 'Yes, because the sheep would not have washed overboard if Carrier had obeyed the penning statute.',
      C: 'Yes, because Rancher is a livestock owner within the class of persons protected by the statute.',
      D: 'No, because negligence per se applies ONLY when the harm suffered (drowning overboard) is the specific type of risk the statute was designed to prevent (preventing contagious disease).'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Gorris v. Scott: Negligence per se requires BOTH that the plaintiff is in the class of persons the statute was intended to protect AND that the injury is the type of harm the statute was designed to prevent.'
  },
  {
    id: 'TORT-18',
    subject: 'Torts',
    topic: 'Negligence Breach — Industry Custom & Learned Hand Formula',
    factPattern:
      'Tugboat Co. operates coastal barges without weather radios. A storm sinks a barge carrying Plaintiff’s cargo; a $100 weather radio would have alerted the crew in time to reach harbor and save $500,000 in cargo. At trial, Tugboat Co. proves that 90% of competing tugboat companies in the industry do not equip their boats with weather radios. Is compliance with industry custom a complete defense to negligence?',
    choices: {
      A: 'Yes, because conforming to the customary standard of an industry conclusively establishes reasonable care.',
      B: 'No, because while industry custom is admissible evidence of due care, it is NOT conclusive—an entire industry may be negligent if a low-burden precaution would prevent a severe foreseeable loss (B < P × L).',
      C: 'No, because industry custom is completely inadmissible in negligence trials.',
      D: 'Yes, unless a federal statute specifically mandated weather radios.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'The T.J. Hooper & United States v. Carroll Towing (Learned Hand formula B < P × L): compliance with industry custom is relevant evidence of reasonable care, but never conclusive.'
  },
  {
    id: 'TORT-19',
    subject: 'Torts',
    topic: 'Actual Causation — Alternative Liability (Summers v. Tice)',
    factPattern:
      'While hunting quail, Hunter 1 and Hunter 2 both negligently fire their shotguns simultaneously in Plaintiff’s direction. A single birdshot pellet strikes Plaintiff in the eye. Ballistics experts testify it is impossible to determine whether the pellet came from Hunter 1’s gun or Hunter 2’s gun. Plaintiff sues both hunters for negligence. How should the court handle actual causation?',
    choices: {
      A: 'Under the doctrine of alternative liability (Summers v. Tice), because both defendants acted negligently and one caused the injury, the burden shifts to each defendant to prove they were NOT the cause; otherwise both are jointly and severally liable.',
      B: 'Dismiss the claims against both hunters because Plaintiff cannot prove by a preponderance of the evidence (>50%) which hunter fired the injurious shot.',
      C: 'Hold each hunter liable for exactly 25% of the damages based on statistical probability.',
      D: 'Hold only the hunter who stood physically closer to Plaintiff liable.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Summers v. Tice (Alternative Liability): when two or more defendants act negligently and plaintiff’s harm was caused by only one of them but it is impossible to identify which, the burden of proof on causation shifts to each defendant.'
  },
  {
    id: 'TORT-20',
    subject: 'Torts',
    topic: 'Proximate Causation — Foreseeable Intervening Medical Malpractice',
    factPattern:
      'Driver negligently runs a red light and strikes Cyclist, breaking Cyclist’s leg. At the emergency room, an ER surgeon negligently missets the bone, causing permanent nerve damage that doubles Cyclist’s disability. Cyclist sues Driver for BOTH the initial broken leg and the aggravated injury caused by the surgeon’s malpractice. Is Driver proximately liable for the aggravated injury?',
    choices: {
      A: 'No, because the surgeon’s independent negligence is a superseding cause that cuts off Driver’s liability.',
      B: 'No, because Driver could not control the quality of hospital care after the collision.',
      C: 'Yes, because subsequent negligent medical treatment of injuries inflicted by a tortfeasor is a foreseeable dependent intervening cause that does NOT break the chain of proximate causation.',
      D: 'Yes, but only if the surgeon was grossly negligent or reckless.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Dependent intervening forces—including subsequent negligent medical treatment and foreseeable rescue attempts—are foreseeable as a matter of law and do not supersede the original tortfeasor’s proximate liability.'
  },
  {
    id: 'TORT-21',
    subject: 'Torts',
    topic: 'Negligence Damages — Pure Economic Loss Rule',
    factPattern:
      'Contractor negligently severs a municipal underground power cable while excavating a public street, knocking out electricity to a three-block commercial district for 12 hours. Restaurant, located two blocks away, suffers zero physical damage to its building, equipment, or food inventory, but loses $8,000 in expected dinner profits because it cannot open during the blackout. Under the traditional pure economic loss rule, can Restaurant recover its $8,000 lost profits from Contractor in negligence?',
    choices: {
      A: 'Yes, because lost business profits during a power outage are completely foreseeable.',
      B: 'Yes, because Contractor’s negligence was the direct but-for cause of the closure.',
      C: 'Yes, under res ipsa loquitur.',
      D: 'No, because under the pure economic loss rule a plaintiff generally cannot recover purely economic losses in negligence absent physical injury to the plaintiff’s person or tangible property.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Under the pure economic loss rule, negligence recovery is generally barred for stand-alone economic losses (e.g., lost profits from an outage or closed bridge) unaccompanied by physical harm to the plaintiff’s person or property.'
  },
  {
    id: 'TORT-22',
    subject: 'Torts',
    topic: 'Negligent Infliction of Emotional Distress (NIED) — Bystander Recovery (Dillon Factors)',
    factPattern:
      'Standing safely on a porch 40 feet from the curb (outside any risk of physical impact), Mother watches in horror as Speeding Driver negligently runs over Mother’s 5-year-old son in the street right in front of her. Mother suffers severe emotional trauma resulting in documented physical symptoms (insomnia and severe weight loss). In a jurisdiction following the modern majority bystander rule (Dillon v. Legg), can Mother recover for NIED?',
    choices: {
      A: 'No, because Mother was never within the physical "zone of danger" of being struck by the car.',
      B: 'Yes, because Mother is a closely related family member who was present at the scene, contemporaneously perceived the injury to her child, and suffered severe emotional distress.',
      C: 'No, because bystander NIED is recognized only when the defendant acted intentionally.',
      D: 'Yes, even if Mother had learned of the accident an hour later by telephone at her office.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Under the modern bystander NIED rule (Dillon v. Legg), a plaintiff outside the zone of danger may recover if they (1) are closely related to the victim, (2) were present at the scene and contemporaneously perceived the injury-producing event, and (3) suffered severe emotional distress.'
  },
  {
    id: 'TORT-23',
    subject: 'Torts',
    topic: 'Strict Liability — Wild Animals vs. Domestic Animals',
    factPattern:
      'Homeowner keeps two pets in a secure backyard: a domesticated golden retriever with no prior history of aggression, and a tamed adult chimpanzee kept as an exotic pet. Both animals escape without any negligence by Homeowner and bite Neighbor on the sidewalk. Neighbor sues Homeowner under strict liability for both bites. What is the result?',
    choices: {
      A: 'Homeowner is strictly liable for the chimpanzee bite (a wild animal), but NOT strictly liable for the dog bite because strict liability for a domestic animal applies only if the owner knew or had reason to know of its abnormally dangerous propensity.',
      B: 'Homeowner is strictly liable for both bites because both animals escaped and injured Neighbor.',
      C: 'Homeowner is strictly liable for neither bite because Homeowner exercised reasonable care to secure the backyard.',
      D: 'Homeowner is strictly liable for the dog bite only, because the chimpanzee was tamed.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Keepers of wild animals are strictly liable for harm characteristic of the animal’s wild nature regardless of care or taming; keepers of domestic animals are strictly liable only if they knew or had reason to know of the specific animal’s dangerous propensity.'
  },
  {
    id: 'TORT-24',
    subject: 'Torts',
    topic: 'Strict Products Liability — Design Defect (Risk-Utility Test)',
    factPattern:
      'Manufacturer designs a table saw without a flesh-sensing blade brake. All saws come off the assembly line matching Manufacturer’s exact blueprints. Consumer is injured when his hand slips onto the blade and sues Manufacturer in strict products liability for a design defect in a risk-utility jurisdiction. What must Consumer prove to establish a design defect under the risk-utility test?',
    choices: {
      A: 'Only that the saw departed from Manufacturer’s intended specifications.',
      B: 'That Manufacturer acted with gross negligence or reckless disregard for consumer safety.',
      C: 'That the foreseeable risks of harm posed by the saw’s design could have been reduced or avoided by adopting a reasonable, economically and technologically feasible alternative design without unduly impairing the saw’s utility.',
      D: 'That Manufacturer is strictly liable simply because table saws are inherently sharp.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Under the risk-utility test (Restatement (Third) of Torts: Products Liability), a design defect requires proof of a reasonable alternative design that is feasible, safer, and does not unduly impair utility or inflate cost disproportionately.'
  },
  {
    id: 'TORT-25',
    subject: 'Torts',
    topic: 'Defamation — Slander Per Se vs. Special Damages',
    factPattern:
      'At a local networking dinner, Defendant orally tells several guests—falsely—that Plaintiff, a licensed CPA, "routinely embezzles money from his tax clients." Plaintiff sues Defendant for slander, but at trial Plaintiff introduces no proof of specific lost clients or measurable pecuniary loss. Can Plaintiff recover general damages for reputational harm?',
    choices: {
      A: 'No, because oral defamation (slander) always requires proof of special pecuniary damages.',
      B: 'No, because only written defamation (libel) allows recovery without special damages.',
      C: 'Only if Plaintiff proves Defendant acted with actual malice under New York Times v. Sullivan.',
      D: 'Yes, because falsely accusing a CPA of embezzling client funds both impugns Plaintiff’s trade/profession and accuses Plaintiff of a serious crime—falling within slander per se, where general damages are presumed.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Slander requires proof of special (pecuniary) damages UNLESS it falls into one of four slander per se categories: (1) impugning business/profession, (2) loathsome disease, (3) serious crime/crime of moral turpitude, or (4) serious sexual misconduct.'
  },
  {
    id: 'TORT-26',
    subject: 'Torts',
    topic: 'Invasion of Privacy — Intrusion Upon Seclusion (No Publication Required)',
    factPattern:
      'Suspicious of a rival executive, Private Investigator secretly plants a hidden microphone inside the executive’s home bedroom and listens to private conversations for a week. Investigator never shares, publishes, or discloses anything heard on the microphone to any third party. When the executive discovers the bug and sues for Invasion of Privacy (Intrusion Upon Seclusion), what is the result?',
    choices: {
      A: 'Investigator wins because all four invasion-of-privacy torts require public disclosure to a large audience.',
      B: 'Executive wins because intrusion upon seclusion requires only an intentional intrusion into a plaintiff’s private affairs or solitude that would be highly offensive to a reasonable person—no publication to third parties is required.',
      C: 'Investigator wins because no defamatory statements were overheard.',
      D: 'Executive wins only if Executive proves special economic damages from the eavesdropping.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Unlike public disclosure of private facts and false light, Intrusion Upon Seclusion requires NO publication—only an intentional intrusion upon solitude or private affairs in a manner highly offensive to a reasonable person.'
  },
  {
    id: 'TORT-27',
    subject: 'Torts',
    topic: 'Public Nuisance — Special Injury Requirement for Private Plaintiffs',
    factPattern:
      'Factory illegally dumps toxic waste into a public river, killing fish along a 10-mile stretch and closing the entire river to recreational boating for the general public. Commercial Marina Owner—whose entire business depends on renting slips and fueling boats on that river—loses $120,000 in revenue and sues Factory for Public Nuisance. Meanwhile, Weekend Boater, who simply misses his Saturday hobby along with thousands of residents, also sues for Public Nuisance. Who has standing to sue for Public Nuisance?',
    choices: {
      A: 'Commercial Marina Owner only, because a private plaintiff may sue for public nuisance only by proving a "special injury" different in kind—not merely in degree—from the harm suffered by the general public.',
      B: 'Both Commercial Marina Owner and Weekend Boater, because both suffered harm from Factory’s illegal dumping.',
      C: 'Neither plaintiff, because only a state attorney general or municipality may ever bring a public nuisance action.',
      D: 'Weekend Boater only, because public nuisance covers recreational rights rather than commercial losses.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'A private individual has standing to sue for public nuisance only upon showing a special/particularized injury different in kind (not merely greater in degree) from that suffered by the public at large.'
  },
  {
    id: 'TORT-28',
    subject: 'Torts',
    topic: 'Multiple Tortfeasors — Joint & Several Liability, Contribution, and Indemnity',
    factPattern:
      'In a traditional joint-and-several liability jurisdiction with comparative contribution, Driver A (30% at fault) and Driver B (70% at fault) negligently collide and cause an indivisible $100,000 injury to Pedestrian. Pedestrian enforces the entire $100,000 judgment against Driver A alone. What is Driver A’s remedy against Driver B?',
    choices: {
      A: 'None, because joint and several liability bars any post-judgment recovery between co-tortfeasors.',
      B: 'Full indemnity of $100,000, because Driver B bore the majority of the fault.',
      C: 'Contribution of $70,000, because a jointly liable defendant who pays more than their comparative share may recover the excess from the other tortfeasor in proportion to relative fault.',
      D: 'Contribution of exactly $50,000, because comparative contribution always splits damages equally regardless of fault percentages.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Under joint and several liability, the plaintiff may collect 100% of an indivisible injury from any liable defendant, who may then seek comparative contribution from co-tortfeasors for amounts paid above their own fault share (whereas indemnity shifts 100% of loss, e.g., vicarious liability or passive retailer vs. manufacturer).'
  }
];
