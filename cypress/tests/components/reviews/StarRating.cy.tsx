import StarRating from '@/components/reviews/StarRating'

describe('<StarRating />', () => {
  describe('read only', () => {
    it('fills stars up to the rating', () => {
      cy.mount(<StarRating kind="public" value={3} label="Public rating" />)
      cy.get('[role="img"]').should('have.attr', 'aria-label', 'Public rating: 3 out of 5 stars')
      cy.get('[cy-id="star"][data-fill="1"]').should('have.length', 3)
      cy.get('[cy-id="star"][data-fill="0"]').should('have.length', 2)
      cy.get('button').should('not.exist')
    })

    it('fills part of a star for a fractional average', () => {
      cy.mount(<StarRating kind="average" value={3.6} label="Average rating" />)
      cy.get('[role="img"]').should('have.attr', 'aria-label', 'Average rating: 3.6 out of 5 stars')
      cy.get('[cy-id="star"][data-fill="1"]').should('have.length', 3)
      cy.get('[cy-id="star"][data-fill="0.6"]').should('have.length', 1)
      cy.get('[cy-id="star"][data-fill="0"]').should('have.length', 1)
    })

    it('shows no filled stars when not rated', () => {
      cy.mount(<StarRating kind="public" value={null} label="Public rating" />)
      cy.get('[role="img"]').should('have.attr', 'aria-label', 'Public rating: Not rated')
      cy.get('[cy-id="star"][data-fill="0"]').should('have.length', 5)
    })

    it('shows the icon and colour of the kind of rating', () => {
      cy.mount(<StarRating kind="private" value={4} label="Private rating" />)
      cy.contains('.material-symbols.text-rating-private', 'lock').should('exist')
      cy.get('[cy-id="star"] .text-rating-private').should('exist')
    })

    it('shows no icon in front of an average without a count', () => {
      cy.mount(<StarRating kind="average" value={4} label="Average rating" />)
      cy.get('[role="img"]').prev().should('not.exist')
    })

    it('shows only the icon and bubble for the user own words without stars', () => {
      cy.mount(<StarRating kind="private" value={null} written={{}} label="Private rating" />)
      cy.get('[cy-id="star"]').should('not.exist')
      cy.contains('.material-symbols', 'lock').should('exist')
      cy.get('[cy-id="commentBubble"]').should('have.attr', 'aria-label', 'You wrote a private review')
    })

    it('leaves out the icon when asked to', () => {
      cy.mount(<StarRating kind="private" hideIcon value={4} label="Private rating" />)
      cy.contains('.material-symbols', 'lock').should('not.exist')
    })

    it('shows how many ratings an average is made of on the three-people icon in front of the stars', () => {
      cy.mount(<StarRating kind="average" value={4.3} count={12} label="Average rating" />)
      cy.contains('.material-symbols.text-rating-average', 'groups').should('exist')
      cy.get('[cy-id="ratingCountBadge"]').should('have.text', '12')
      cy.get('[aria-label="12 ratings"]').next().should('have.attr', 'aria-label', 'Average rating: 4.3 out of 5 stars')
    })

    it('shows a speech bubble after the stars when the rating has words with it', () => {
      cy.mount(<StarRating kind="average" value={4.3} count={12} written={{ count: 3 }} label="Average rating" />)
      cy.get('[cy-id="commentBubble"]').should('have.text', '3')
      cy.mount(<StarRating kind="private" value={4} written={{}} label="Private rating" />)
      cy.get('[cy-id="commentBubble"]').should('have.attr', 'aria-label', 'You wrote a private review')
      cy.mount(<StarRating kind="public" value={4} label="Public rating" />)
      cy.get('[cy-id="commentBubble"]').should('not.exist')
    })

    it('says in a pop-up whose rating it is', () => {
      const hoverShows = (text: string) => {
        // Start away from the stars, which are in the top left corner, so the pointer enters them each time
        cy.get('body').realHover({ position: 'bottomRight' })
        cy.get('[cy-id="tooltip-reference"]').realHover()
        cy.get('[cy-id="tooltip-floating"]').should('be.visible').and('have.text', text)
      }

      cy.mount(<StarRating kind="average" value={4.3} count={12} label="Average rating" />)
      hoverShows('Average of 12 ratings from other users')

      cy.mount(<StarRating kind="private" value={4} label="Private rating" />)
      hoverShows('Your private rating')

      cy.mount(<StarRating kind="public" value={4} label="Public rating" />)
      hoverShows('Your public rating')
    })

    it('shows the review in full under whose rating it is, keeping its line breaks', () => {
      cy.mount(<StarRating kind="private" value={4} written={{ text: 'First line\nSecond line' }} label="Private rating" />)
      cy.get('[cy-id="tooltip-reference"]').realHover()
      cy.get('[cy-id="tooltip-floating"]').should('be.visible').and('contain.text', 'Your private rating and review')
      cy.get('[cy-id="ratingReviewText"]').should('have.text', 'First line\nSecond line').and('have.css', 'white-space', 'pre-line')
    })

    it('says how many reviews an average has under it', () => {
      cy.mount(<StarRating kind="average" value={4.3} count={12} written={{ count: 3 }} label="Average rating" />)
      cy.get('[cy-id="tooltip-reference"]').realHover()
      cy.get('[cy-id="ratingReviewText"]').should('have.text', 'with 3 reviews')
    })

    it('has no pop-up for one person rating, for no rating or inside another pop-up', () => {
      cy.mount(<StarRating kind="average" value={4} label="Average rating" />)
      cy.get('[cy-id="tooltip-reference"]').should('not.exist')

      cy.mount(<StarRating kind="public" value={null} label="Public rating" />)
      cy.get('[cy-id="tooltip-reference"]').should('not.exist')

      cy.mount(<StarRating inPopup kind="private" value={4} label="Private rating" />)
      cy.get('[cy-id="tooltip-reference"]').should('not.exist')
    })
  })

  describe('short', () => {
    it('shows the icon, the number then a star', () => {
      cy.mount(<StarRating short kind="private" value={5} label="Private rating" />)
      cy.get('[role="img"]').should('have.attr', 'aria-label', 'Private rating: 5 out of 5 stars').and('have.text', 'lock5star')
      cy.get('[cy-id="star"]').should('not.exist')
    })

    it('shows the three-people icon for an average, without its count', () => {
      cy.mount(<StarRating short kind="average" value={4.3} label="Average rating" />)
      cy.get('[role="img"]').should('have.text', 'groups4.3star').and('have.class', 'text-rating-average')
      cy.get('[cy-id="ratingCountBadge"]').should('not.exist')
    })

    it('adds a bubble for notes of a higher kind', () => {
      cy.mount(<StarRating short kind="public" value={5} note="private" label="Public rating" />)
      cy.get('[cy-id="commentBubble"]').should('have.attr', 'aria-label', 'You wrote a private review')
      cy.get('[role="img"]').first().should('have.attr', 'aria-label', 'Public rating: 5 out of 5 stars, You wrote a private review')
    })

    it('shows only the icon and bubble for notes without stars', () => {
      cy.mount(<StarRating short kind="public" value={null} note="public" label="Public rating" />)
      cy.get('[role="img"]').first().should('have.text', 'person').and('have.attr', 'aria-label', 'You wrote a public review')
      cy.get('[cy-id="commentBubble"]').should('exist')
    })

    it('shows nothing when not rated', () => {
      cy.mount(<StarRating short kind="public" value={null} label="Public rating" />)
      cy.get('[role="img"]').should('not.exist')
    })
  })

  describe('editable', () => {
    it('sets the rating on click', () => {
      const onChange = cy.stub().as('onChange')
      cy.mount(<StarRating kind="public" value={null} onChange={onChange} label="Public rating" />)
      cy.get('[role="group"]').should('have.attr', 'aria-label', 'Public rating')
      cy.get('[role="group"] button').should('have.length', 5)
      cy.get('[aria-label="4 out of 5 stars"]').click()
      cy.get('@onChange').should('have.been.calledOnceWith', 4)
    })

    it('clears the rating when the current star is clicked again', () => {
      const onChange = cy.stub().as('onChange')
      cy.mount(<StarRating kind="public" value={2} onChange={onChange} label="Public rating" />)
      cy.get('[aria-label="2 out of 5 stars"]').should('have.attr', 'aria-pressed', 'true').click()
      cy.get('@onChange').should('have.been.calledOnceWith', null)
    })

    it('previews the rating on hover', () => {
      cy.mount(<StarRating kind="public" value={1} onChange={() => {}} label="Public rating" />)
      cy.get('[aria-label="5 out of 5 stars"]').trigger('mouseover')
      cy.get('[cy-id="star"][data-fill="1"]').should('have.length', 5)
      cy.get('[role="group"]').trigger('mouseout')
    })

    it('does not change when disabled', () => {
      const onChange = cy.stub().as('onChange')
      cy.mount(<StarRating kind="public" value={null} onChange={onChange} label="Public rating" disabled />)
      cy.get('[aria-label="3 out of 5 stars"]').should('be.disabled').click({ force: true })
      cy.get('@onChange').should('not.have.been.called')
    })
  })
})
