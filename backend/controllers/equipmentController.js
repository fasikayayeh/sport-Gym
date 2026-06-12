import Equipment from '../models/Equipment.js';

// @desc    Get all equipment (Admin only)
// @route   GET /api/equipment
// @access  Private/Admin
export const getEquipmentList = async (req, res) => {
  try {
    const list = await Equipment.find().sort({ name: 1 });
    res.json({ success: true, count: list.length, equipment: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add new equipment (Admin only)
// @route   POST /api/equipment
// @access  Private/Admin
export const addEquipment = async (req, res) => {
  try {
    const { name, quantity, purchaseDate, maintenanceDate, status, notes } = req.body;

    const equipment = await Equipment.create({
      name,
      quantity,
      purchaseDate,
      maintenanceDate,
      status,
      notes,
    });

    res.status(201).json({ success: true, equipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update equipment details (Admin only)
// @route   PUT /api/equipment/:id
// @access  Private/Admin
export const updateEquipment = async (req, res) => {
  try {
    const { name, quantity, purchaseDate, maintenanceDate, status, notes } = req.body;
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    equipment.name = name || equipment.name;
    equipment.quantity = quantity !== undefined ? quantity : equipment.quantity;
    equipment.purchaseDate = purchaseDate || equipment.purchaseDate;
    equipment.maintenanceDate = maintenanceDate || equipment.maintenanceDate;
    equipment.status = status || equipment.status;
    equipment.notes = notes !== undefined ? notes : equipment.notes;

    const updated = await equipment.save();
    res.json({ success: true, equipment: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete equipment (Admin only)
// @route   DELETE /api/equipment/:id
// @access  Private/Admin
export const deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    await equipment.deleteOne();
    res.json({ success: true, message: 'Equipment removed from records' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
