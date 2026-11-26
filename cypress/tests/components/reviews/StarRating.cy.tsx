import StarRating from '@/components/reviews/StarRating'

describe('<StarRating />', () => {
  describe('read only', () => {
    it('fills stars up to the rating', () => {
      cy.mount(<StarRating value={3} label="Public rating" />)
      cy.get('[role="img"]').should('have.attr', 'aria-label', 'Public rating: 3 out of 5 stars')
      cy.get('.material-symbols.fill').should('have.length', 3)
      cy.get('button').should('not.exist')
    })

    it('rounds an average to the nearest star', () => {
      cy.mount(<StarRating value={3.6} label="Average rating" />)
      cy.get('.material-symbols.fill').should('have.length', 4)
    })

    it('shows no filled stars when not rated', () => {
      cy.mount(<StarRating value={null} label="Public rating" />)
      cy.get('[role="img"]').should('have.attr', 'aria-label', 'Public rating: Not rated')
      cy.get('.material-symbols.fill').should('not.exist')
    })
  })

  describe('editable', () => {
    it('sets the rating on click', () => {
      const onChange = cy.stub().as('onChange')
      cy.mount(<StarRating value={null} onChange={onChange} label="Public rating" />)
      cy.get('[role="radiogroup"]').should('have.attr', 'aria-label', 'Public rating')
      cy.get('[role="radio"]').should('have.length', 5)
      cy.get('[aria-label="4 out of 5 stars"]').click()
      cy.get('@onChange').should('have.been.calledOnceWith', 4)
    })

    it('clears the rating when the current star is clicked again', () => {
      const onChange = cy.stub().as('onChange')
      cy.mount(<StarRating value={2} onChange={onChange} label="Public rating" />)
      cy.get('[aria-label="2 out of 5 stars"]').should('have.attr', 'aria-checked', 'true').click()
      cy.get('@onChange').should('have.been.calledOnceWith', null)
    })

    it('previews the rating on hover', () => {
      cy.mount(<StarRating value={1} onChange={() => {}} label="Public rating" />)
      cy.get('[aria-label="5 out of 5 stars"]').trigger('mouseover')
      cy.get('.material-symbols.fill').should('have.length', 5)
      cy.get('[role="radiogroup"]').trigger('mouseout')
    })

    it('does not change when disabled', () => {
      const onChange = cy.stub().as('onChange')
      cy.mount(<StarRating value={null} onChange={onChange} label="Public rating" disabled />)
      cy.get('[aria-label="3 out of 5 stars"]').should('be.disabled').click({ force: true })
      cy.get('@onChange').should('not.have.been.called')
    })
  })
})
