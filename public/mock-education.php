<?php
header('Content-Type: application/json');

// Simulate education_levels table
$education_levels = [1, 2, 3];

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

$errors = [];

// Validation rules
function is_date($date) {
    return (bool)strtotime($date);
}

// education_level_id: required|exists:education_levels,id
if (!isset($input['education_level_id']) || $input['education_level_id'] === '') {
    $errors['education_level_id'] = 'Education level is required.';
} elseif (!in_array($input['education_level_id'], $education_levels)) {
    $errors['education_level_id'] = 'Selected education level does not exist.';
}
// institution_name: required|string|max:255
if (!isset($input['institution_name']) || $input['institution_name'] === '') {
    $errors['institution_name'] = 'Institution name is required.';
} elseif (!is_string($input['institution_name']) || strlen($input['institution_name']) > 255) {
    $errors['institution_name'] = 'Institution name must be less than 255 characters.';
}
// field_of_study: required|string|max:255
if (!isset($input['field_of_study']) || $input['field_of_study'] === '') {
    $errors['field_of_study'] = 'Field of study is required.';
} elseif (!is_string($input['field_of_study']) || strlen($input['field_of_study']) > 255) {
    $errors['field_of_study'] = 'Field of study must be less than 255 characters.';
}
// start_date: required|date
if (!isset($input['start_date']) || $input['start_date'] === '') {
    $errors['start_date'] = 'Start date is required.';
} elseif (!is_date($input['start_date'])) {
    $errors['start_date'] = 'Start date must be a valid date.';
}
// end_date: nullable|date|after_or_equal:start_date
if (isset($input['end_date']) && $input['end_date'] !== '') {
    if (!is_date($input['end_date'])) {
        $errors['end_date'] = 'End date must be a valid date.';
    } elseif (isset($input['start_date']) && is_date($input['start_date']) && strtotime($input['end_date']) < strtotime($input['start_date'])) {
        $errors['end_date'] = 'End date must be after or equal to start date.';
    }
}
// is_current: boolean
if (isset($input['is_current']) && !is_bool($input['is_current'])) {
    $errors['is_current'] = 'Is Current must be a boolean.';
}
// grade: nullable|string|max:50
if (isset($input['grade']) && $input['grade'] !== '' && (!is_string($input['grade']) || strlen($input['grade']) > 50)) {
    $errors['grade'] = 'Grade must be less than 50 characters.';
}
// description: nullable|string
if (isset($input['description']) && $input['description'] !== '' && !is_string($input['description'])) {
    $errors['description'] = 'Description must be a string.';
}
// is_optional: boolean
if (isset($input['is_optional']) && !is_bool($input['is_optional'])) {
    $errors['is_optional'] = 'Is Optional must be a boolean.';
}

if (count($errors) > 0) {
    echo json_encode([
        'success' => false,
        'errors' => $errors,
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'Education record submitted successfully!'
]);
