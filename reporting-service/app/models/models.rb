class Member < ApplicationRecord
  has_many :loans
  has_many :savings
  
  validates :name, presence: true
  validates :email, presence: true, uniqueness: true
  validates :balance, numericality: { greater_than_or_equal_to: 0 }
end

class Loan < ApplicationRecord
  belongs_to :member
  
  validates :amount, presence: true, numericality: { greater_than: 0 }
  validates :status, presence: true, inclusion: { in: %w[pending approved rejected] }
end

class Saving < ApplicationRecord
  belongs_to :member
  
  validates :amount, presence: true, numericality: { greater_than: 0 }
  validates :type, presence: true, inclusion: { in: %w[regular fixed] }
end