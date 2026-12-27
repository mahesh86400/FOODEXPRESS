import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function getAddressFields(body) {
  return {
    label: body.label,
    addressLine: body.addressLine,
    city: body.city,
    state: body.state,
    pincode: body.pincode,
    isDefault: body.isDefault,
  };
}

export const getAddresses = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    addresses: request.user.addresses,
  });
});

export const addAddress = asyncHandler(async (request, response) => {
  if (request.body.isDefault) {
    request.user.addresses.forEach((address) => {
      address.isDefault = false;
    });
  }

  request.user.addresses.push(getAddressFields(request.body));
  await request.user.save();
  const address = request.user.addresses[request.user.addresses.length - 1];

  response.status(201).json({
    success: true,
    address,
  });
});

export const updateAddress = asyncHandler(async (request, response) => {
  const address = request.user.addresses.id(request.params.id);

  if (!address) {
    throw new AppError('Address not found', 404);
  }

  if (request.body.isDefault) {
    request.user.addresses.forEach((item) => {
      item.isDefault = false;
    });
  }

  Object.entries(getAddressFields(request.body)).forEach(([key, value]) => {
    if (value !== undefined) {
      address[key] = value;
    }
  });

  await request.user.save();

  response.status(200).json({
    success: true,
    address,
  });
});

export const deleteAddress = asyncHandler(async (request, response) => {
  const address = request.user.addresses.id(request.params.id);

  if (!address) {
    throw new AppError('Address not found', 404);
  }

  request.user.addresses.pull(request.params.id);
  await request.user.save();

  response.status(200).json({
    success: true,
    message: 'Address deleted',
  });
});

export const setDefaultAddress = asyncHandler(async (request, response) => {
  const address = request.user.addresses.id(request.params.id);

  if (!address) {
    throw new AppError('Address not found', 404);
  }

  request.user.addresses.forEach((item) => {
    item.isDefault = item._id.toString() === request.params.id;
  });
  await request.user.save();

  response.status(200).json({
    success: true,
    address,
  });
});

