import { CommentBubble, RatingRowIcon } from '@/components/reviews/RatingRowIcons'

describe('<RatingRowIcon />', () => {
  it('shows three people with how many ratings the average is made of', () => {
    cy.mount(<RatingRowIcon kind="average" count={7} />)
    cy.contains('.material-symbols', 'groups').should('exist')
    cy.get('[cy-id="ratingCountBadge"]').should('have.text', '7')
  })

  it('keeps the left edge of the count where it is as the number grows', () => {
    const lefts: number[] = []
    for (const count of [7, 46, 128, 1024]) {
      cy.mount(
        <span style={{ fontSize: '40px' }}>
          <RatingRowIcon kind="average" count={count} />
        </span>
      )
      cy.get('[cy-id="ratingCountBadge"]').then(([badge]) => {
        lefts.push(badge.getBoundingClientRect().left - badge.parentElement!.getBoundingClientRect().left)
      })
    }
    cy.then(() => expect(new Set(lefts.map((left) => Math.round(left))).size).to.eq(1))
  })

  it('takes the same room for every kind, so the stars after it line up', () => {
    const widths: number[] = []
    for (const kind of ['private', 'public', 'average'] as const) {
      cy.mount(<RatingRowIcon kind={kind} count={kind === 'average' ? 1024 : undefined} />)
      cy.get('span[aria-hidden]')
        .first()
        .then(([icon]) => {
          widths.push(icon.getBoundingClientRect().width)
        })
    }
    cy.then(() => expect(new Set(widths).size).to.eq(1))
  })
})

describe('<CommentBubble />', () => {
  it('holds how many other users wrote a review', () => {
    cy.mount(<CommentBubble kind="average" count={3} />)
    cy.get('[cy-id="commentBubble"]').should('have.text', '3').and('have.attr', 'aria-label', '3 reviews from other users')
  })

  it('is empty on the user own ratings and says what they wrote', () => {
    cy.mount(<CommentBubble kind="private" />)
    cy.get('[cy-id="commentBubble"]').should('have.text', '').and('have.attr', 'aria-label', 'You wrote a private review')
    cy.mount(<CommentBubble kind="public" />)
    cy.get('[cy-id="commentBubble"]').should('have.attr', 'aria-label', 'You wrote a public review')
  })

  it('fits any number inside the bubble with room to spare', () => {
    for (const count of [3, 46, 128, 1024]) {
      cy.mount(
        <span style={{ fontSize: '40px' }}>
          <CommentBubble kind="average" count={count} />
        </span>
      )
      cy.get('[cy-id="commentBubble"] > span').then(([bubble]) => {
        const number = bubble.querySelector(':scope > span')!.getBoundingClientRect()
        const box = bubble.getBoundingClientRect()
        expect(number.left - box.left, `left gap for ${count}`).to.be.greaterThan(box.height * 0.25)
        expect(box.right - number.right, `right gap for ${count}`).to.be.greaterThan(box.height * 0.25)
      })
    }
  })
})
