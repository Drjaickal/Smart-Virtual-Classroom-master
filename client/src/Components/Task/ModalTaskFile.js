import React, { useState } from "react";
import Select from "react-select";
import SemanticDatepicker from "react-semantic-ui-datepickers";
import {
  Dropdown,
  Button,
  Form,
  Grid,
  TextArea,
  Modal,
  Confirm,
  Header,
  Message,
} from "semantic-ui-react";
import { useDispatch, useSelector } from "react-redux";
import { isAuth } from "../../helpers/auth";
import FileUpload from "../../utlis/FileUpload";
import {
  assignTask,
  getTaskByTeacher,
  postTasks,
} from "../../redux/slices/Task";
import { MultiSelect } from "react-multi-select-component";

export default function ModalTaskFile(props) {
  const currentClass = JSON.parse(localStorage.getItem("idClass"));
  const seances = useSelector((state) => state.seance.seance);
  const dispatch = useDispatch();

  // State for the form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endDate, setEndDate] = useState(null);
  const [selectedSeance, setSelectedSeance] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [images, setImages] = useState([]);

  // State for controlling modals and messages
  const [openModel, setOpenModel] = useState(false);
  const [confirmAction, setConfirmAction] = useState({
    isOpen: false,
    action: null,
  });
  const [successMessage, setSuccessMessage] = useState("");

  // Prepare options for the dropdowns
  const studentOptions = currentClass.classUsers.map((user) => ({
    label: user.name,
    value: user._id,
  }));

  const seanceOptions = seances.map((seance) => ({
    label: seance.titre,
    value: seance,
  }));

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setEndDate(null);
    setSelectedSeance(null);
    setSelectedStudents([]);
    setImages([]);
    setSuccessMessage("Task submitted successfully!");
  };

  // This is the new, combined handler for both "Save" and "Assign"
  const handleConfirm = () => {
    const listStudents = currentClass.classUsers.filter((user) =>
      selectedStudents.some((selected) => selected.value === user._id)
    );

    const finalTask = {
      title,
      description,
      endDate,
      theme: selectedSeance.value,
      listStudents: listStudents,
      listQuestion: images,
      cour: currentClass._id,
      typeTask: "File",
      creator: isAuth()._id,
    };

    const actionToDispatch =
      confirmAction.action === "save" ? postTasks : assignTask;

    dispatch(actionToDispatch(finalTask)).then(() => {
      const taskDetail = {
        idUser: isAuth()._id,
        idClass: currentClass._id,
      };
      dispatch(getTaskByTeacher(taskDetail));
      resetForm();
    });

    setConfirmAction({ isOpen: false, action: null }); // Close the confirmation dialog
  };

  const isButtonDisabled =
    !title ||
    !description ||
    !endDate ||
    !selectedSeance ||
    selectedStudents.length === 0;

  return (
    <>
      <Modal
        trigger={
          <Dropdown.Item
            onClick={() => {
              setSuccessMessage(""); // Clear previous success messages when opening
              setOpenModel(true);
            }}
            icon="clipboard"
            text="Add Task"
          />
        }
        dimmer="inverted"
        size="tiny"
        closeIcon="close"
        open={openModel}
        onClose={() => setOpenModel(false)}
      >
        <Modal.Header>{props.headerTitle}</Modal.Header>
        <Modal.Content>
          {successMessage && (
            <Message
              success
              color="green"
              header="Nice one! 📒 📕 📚 📖"
              content={successMessage}
            />
          )}

          <Grid>
            <Grid.Row>
              <Grid.Column width={10}>
                <Form>
                  <Form.Field>
                    <Form.Input
                      label="Title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Title"
                    />
                  </Form.Field>
                  <Form.Field required>
                    <label>Description</label>
                    <TextArea
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Description.."
                      style={{ minHeight: 50 }}
                    />
                  </Form.Field>
                  <Form.Field>
                    <label>Due</label>
                    <SemanticDatepicker
                      onChange={(e, data) => setEndDate(data.value)}
                      value={endDate}
                    />
                  </Form.Field>
                </Form>
              </Grid.Column>
              <Grid.Column width={6}>
                <Header
                  as="h5"
                  icon="check square outline"
                  content={"Choose Theme"}
                />
                <Select
                  options={seanceOptions}
                  value={selectedSeance}
                  onChange={setSelectedSeance}
                />

                <Header
                  as="h5"
                  icon="check square outline"
                  content={"For Student"}
                />
                <MultiSelect
                  options={studentOptions}
                  value={selectedStudents}
                  onChange={setSelectedStudents}
                  labelledBy="Select"
                />
              </Grid.Column>
            </Grid.Row>
          </Grid>

          <FileUpload refreshFunction={setImages} listfile={null} />
        </Modal.Content>

        <Modal.Actions>
          <Button color="black" floated="right" onClick={() => setOpenModel(false)}>
            Back
          </Button>

          <Button
            color="red"
            type="submit"
            onClick={() => setConfirmAction({ isOpen: true, action: "save" })}
            disabled={isButtonDisabled}
          >
            Save
          </Button>
          <Confirm
            size="tiny"
            header="Save Task To Assign"
            content="Are you sure?"
            open={confirmAction.isOpen && confirmAction.action === "save"}
            onCancel={() => setConfirmAction({ isOpen: false, action: null })}
            onConfirm={handleConfirm}
          />

          <Button
            color="red"
            type="submit"
            onClick={() => setConfirmAction({ isOpen: true, action: "assign" })}
            disabled={isButtonDisabled}
          >
            Assign
          </Button>

          <Confirm
            size="tiny"
            header="Assign Task To Student"
            content="Are you sure?"
            open={confirmAction.isOpen && confirmAction.action === "assign"}
            onCancel={() => setConfirmAction({ isOpen: false, action: null })}
            onConfirm={handleConfirm}
          />
        </Modal.Actions>
      </Modal>
    </>
  );
}