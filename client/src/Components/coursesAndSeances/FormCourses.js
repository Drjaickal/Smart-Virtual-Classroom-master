import React, { useState, useMemo } from "react";
import "react-dropzone-uploader/dist/styles.css";
import Dropzone from "react-dropzone-uploader";
import {
  Button,
  Dimmer,
  Form,
  Header,
  Loader,
  Message,
} from "semantic-ui-react";
import { useDispatch, useSelector } from "react-redux";
import {
  AddCourses,
  RetrieveCoursesByIdClass,
} from "../../redux/slices/Courses";
import TextareaAutosize from "react-textarea-autosize";
import { isAuth } from "../../helpers/auth";
import { notificationsApi } from "../../api/api";
// FIX: The problematic import for the socket file has been removed.

// FIX: We will now import the socket.io-client library directly.
import io from "socket.io-client";

function FormCourses(props) {
  // FIX: The socket connection is now created directly inside the component.
  // It uses a memo to prevent reconnecting on every render.
  const socket = useMemo(() => io("http://localhost:5000"), []);

  const seances = useSelector((state) => state.seance.seance);
  const dispatch = useDispatch();

  const [titre, SetTitre] = useState("");
  const [description, SetDescription] = useState("");
  const [selectedItem, SetSelectedItem] = useState("");
  const [multiple_resources, SetMultiple_resources] = useState([]);
  const [formClassName, SetFormClassName] = useState("");
  const [formSuccessMessage, SetFormSuccessMessage] = useState("");
  const [formErrorMessage, SetFormErrorMessage] = useState("");
  const [loader, SetLoader] = useState(false);

  const CurrentClass = JSON.parse(localStorage.getItem("idClass"));
  const idClass = CurrentClass._id;

  const SeanceOptions = useMemo(() => {
    if (!seances) return [];
    return seances.map((seance) => ({
      key: seance._id,
      text: seance.titre,
      value: seance.titre,
    }));
  }, [seances]);

  const handleTitreChanges = (e) => {
    SetTitre(e.target.value);
  };

  const handleDescriptionChanges = (e) => {
    SetDescription(e.target.value);
  };

  const handleChangeSelect = (e) => {
    SetSelectedItem(e.target.value);
  };

  const AddCourse = (e) => {
    e.preventDefault();
    SetLoader(true);

    const idOwner = isAuth()._id;
    const members = CurrentClass.classUsers.map((user) => user._id);

    dispatch(
      AddCourses(
        selectedItem,
        titre,
        description,
        multiple_resources,
        idOwner,
        idClass
      )
    )
      .then((response) => {
        SetLoader(false);
        const newNotif = {
          Message: "new Courses was added check your timeline ! !",
          Owner: members,
          Course: response.result._id,
        };

        notificationsApi.addNotification(newNotif);
        socket.emit("add-new-notification", members);

        dispatch(RetrieveCoursesByIdClass(CurrentClass._id));

        SetFormClassName("success");
        SetFormSuccessMessage(response.msg);

        SetTitre("");
        SetDescription("");
        SetSelectedItem("");
        SetMultiple_resources([]);
      })
      .catch((err) => {
        SetLoader(false);
        const errorMessage = err.response?.data?.msg || `Something went wrong: ${err}`;
        SetFormClassName("warning");
        SetFormErrorMessage(errorMessage);
      });
  };

  const handleChangeStatus = ({ meta, file }, status) => {
    if (status === "done") {
      SetMultiple_resources((prevResources) => [...prevResources, file]);
    }
    if (status === "removed") {
      SetMultiple_resources((prevResources) =>
        prevResources.filter((f) => f !== file)
      );
    }
  };

  return (
    <div>
      <Form className={formClassName} onSubmit={AddCourse}>
        <Form.Input
          label="Titre"
          type="text"
          placeholder={"Seance 1"}
          name="Titre"
          maxLength="40"
          required
          value={titre}
          onChange={handleTitreChanges}
        />
        <Form.Field
          control={TextareaAutosize}
          label="Description"
          type="text"
          placeholder="In this workshop we will learn ..."
          name="Description"
          required
          value={description}
          onChange={handleDescriptionChanges}
        />
        <Header as="h5" icon="file alternate outline" content="Select Seance" />

        <select value={selectedItem} onChange={handleChangeSelect} required>
          <option value="" disabled>Please select a seance</option>
          {SeanceOptions.map((c) => (
            <option key={c.key} value={c.value}>
              {c.text}
            </option>
          ))}
        </select>

        <Header as="h5" icon="images outline" content="Select Files" />

        <Dropzone
          styles={{ dropzone: { minHeight: 120, maxHeight: 250 } }}
          onChangeStatus={handleChangeStatus}
        />
        <br />
        {loader ? (
          <Dimmer active inverted>
            <Loader inline="centered">Preparing Files ... please wait !</Loader>
          </Dimmer>
        ) : (
          <>
            {formSuccessMessage && (
              <Message
                success
                color="green"
                header="Nice one! 📒 📕 📚 📖"
                content={formSuccessMessage}
              />
            )}
            {formErrorMessage && (
              <Message
                warning
                color="yellow"
                header="Woah! 😱 😨"
                content={formErrorMessage}
              />
            )}
          </>
        )}

        <br />
        <Button type="submit" color="black" floated="right">
          Add
        </Button>
        <br />
        <br />
      </Form>
    </div>
  );
}

export default FormCourses;