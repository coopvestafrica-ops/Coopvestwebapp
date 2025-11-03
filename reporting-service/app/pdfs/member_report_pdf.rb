require 'prawn'

class MemberReportPdf < Prawn::Document
  def initialize(member, loans, savings)
    super()
    @member = member
    @loans = loans
    @savings = savings
    generate_content
  end
  
  private
  
  def generate_content
    # Header
    header
    
    # Member Information
    member_info
    
    # Loans Summary
    loans_summary
    
    # Savings Summary
    savings_summary
    
    # Footer
    footer
  end
  
  def header
    text 'Coopvest Member Report', size: 20, style: :bold, align: :center
    text "Generated at: #{Time.current.strftime('%B %d, %Y')}", align: :right
    move_down 20
  end
  
  def member_info
    text 'Member Information', size: 16, style: :bold
    move_down 10
    
    table([
      ['Name:', @member.name],
      ['Email:', @member.email],
      ['Current Balance:', format_currency(@member.balance)],
      ['Member Since:', @member.created_at.strftime('%B %d, %Y')]
    ], width: 500) do
      cells.borders = []
      columns(0).font_style = :bold
    end
    
    move_down 20
  end
  
  def loans_summary
    text 'Loan History', size: 16, style: :bold
    move_down 10
    
    if @loans.any?
      data = [['Date', 'Amount', 'Status']]
      @loans.each do |loan|
        data << [
          loan.created_at.strftime('%Y-%m-%d'),
          format_currency(loan.amount),
          loan.status.titleize
        ]
      end
      
      table(data, width: 500) do
        row(0).font_style = :bold
        columns(1).align = :right
      end
    else
      text 'No loans found'
    end
    
    move_down 20
  end
  
  def savings_summary
    text 'Savings History', size: 16, style: :bold
    move_down 10
    
    if @savings.any?
      data = [['Date', 'Type', 'Amount']]
      @savings.each do |saving|
        data << [
          saving.created_at.strftime('%Y-%m-%d'),
          saving.type.titleize,
          format_currency(saving.amount)
        ]
      end
      
      table(data, width: 500) do
        row(0).font_style = :bold
        columns(2).align = :right
      end
    else
      text 'No savings found'
    end
  end
  
  def footer
    move_down 30
    text 'This is a computer-generated report', size: 8, align: :center
    text "Report ID: #{SecureRandom.hex(8)}", size: 8, align: :center
  end
  
  def format_currency(amount)
    '₦%.2f' % amount
  end
end