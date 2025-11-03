class ReportsController < ApplicationController
  def member_report
    @member = Member.find(params[:member_id])
    @loans = @member.loans
    @savings = @member.savings
    
    respond_to do |format|
      format.json { render json: generate_member_report }
      format.xlsx { 
        response.headers['Content-Disposition'] = 'attachment; filename="member_report.xlsx"'
        render xlsx: 'member_report', filename: 'member_report.xlsx'
      }
      format.pdf {
        pdf = MemberReportPdf.new(@member, @loans, @savings)
        send_data pdf.render, filename: 'member_report.pdf', type: 'application/pdf'
      }
    end
  end
  
  def savings_summary
    @start_date = params[:start_date].presence || 30.days.ago
    @end_date = params[:end_date].presence || Time.current
    
    @savings = Saving.where(created_at: @start_date..@end_date)
                    .group_by(&:type)
                    .transform_values { |savings| savings.sum(&:amount) }
    
    respond_to do |format|
      format.json { render json: @savings }
      format.xlsx {
        response.headers['Content-Disposition'] = 'attachment; filename="savings_summary.xlsx"'
        render xlsx: 'savings_summary', filename: 'savings_summary.xlsx'
      }
    end
  end
  
  def loan_analytics
    @loans = Loan.all
    @total_loans = @loans.count
    @approved_loans = @loans.where(status: 'approved').count
    @total_amount = @loans.sum(:amount)
    @average_amount = @loans.average(:amount)
    
    @monthly_distribution = @loans.group_by_month(:created_at).count
    
    render json: {
      total_loans: @total_loans,
      approved_loans: @approved_loans,
      total_amount: @total_amount,
      average_amount: @average_amount,
      monthly_distribution: @monthly_distribution
    }
  end
  
  private
  
  def generate_member_report
    {
      member: {
        id: @member.id,
        name: @member.name,
        email: @member.email,
        balance: @member.balance,
        joined_at: @member.created_at
      },
      loans: @loans.map { |loan|
        {
          amount: loan.amount,
          status: loan.status,
          created_at: loan.created_at,
          approved_at: loan.approved_at
        }
      },
      savings: @savings.map { |saving|
        {
          amount: saving.amount,
          type: saving.type,
          created_at: saving.created_at
        }
      },
      summary: {
        total_loans: @loans.sum(:amount),
        total_savings: @savings.sum(:amount),
        active_loans: @loans.where(status: 'approved').count
      }
    }
  end
end