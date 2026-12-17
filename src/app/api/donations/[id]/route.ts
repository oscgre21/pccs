import { NextRequest, NextResponse } from 'next/server';
import { getDonationById } from '@/lib/db/donation.service';

/**
 * GET /api/donations/[id]
 * Returns donation details by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Donation ID is required' },
        { status: 400 }
      );
    }

    const donation = await getDonationById(id);

    if (!donation) {
      return NextResponse.json(
        { success: false, error: 'Donation not found' },
        { status: 404 }
      );
    }

    // Public endpoint: only return the fields the confirmation page needs.
    // Never expose rawProviderResponse, status history or provider IDs here.
    const donationWithAmount = {
      id: donation.id,
      donorName: donation.donorName,
      donorEmail: donation.donorEmail,
      donorPhone: donation.donorPhone,
      comment: donation.comment,
      amount: donation.amount ? parseFloat(donation.amount.toString()) : 0,
      orderNumber: donation.orderNumber,
      status: donation.status,
      authorizationCode: donation.authorizationCode,
      azulOrderId: donation.azulOrderId,
      rrn: donation.rrn,
      isoCode: donation.isoCode,
      responseCode: donation.responseCode,
      responseMessage: donation.responseMessage,
      errorDescription: donation.errorDescription,
      validationErrors: donation.validationErrors,
      createdAt: donation.createdAt,
      approvedAt: donation.approvedAt,
      declinedAt: donation.declinedAt,
      cancelledAt: donation.cancelledAt,
      donationType: donation.donationType ? {
        id: donation.donationType.id,
        name: donation.donationType.name,
        description: donation.donationType.description,
        amount: donation.donationType.amount
          ? parseFloat(donation.donationType.amount.toString())
          : 0,
      } : null,
    };

    return NextResponse.json({
      success: true,
      donation: donationWithAmount,
    });
  } catch (error) {
    console.error('[GetDonation] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get donation',
      },
      { status: 500 }
    );
  }
}
